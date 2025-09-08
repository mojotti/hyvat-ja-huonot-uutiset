import {
  Duration,
  RemovalPolicy,
  Stack,
  StackProps,
  CfnOutput,
} from "aws-cdk-lib";
import { Construct } from "constructs";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import {
  Runtime,
  Code,
  Function as LambdaFunction,
} from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import {
  HttpApi,
  CorsHttpMethod,
  HttpMethod,
} from "aws-cdk-lib/aws-apigatewayv2";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import { Rule, Schedule } from "aws-cdk-lib/aws-events";
import { LambdaFunction as TargetsLambdaFunction } from "aws-cdk-lib/aws-events-targets";
import { Bucket, BucketEncryption } from "aws-cdk-lib/aws-s3";
import {
  Distribution,
  ViewerProtocolPolicy,
  AllowedMethods,
  CachePolicy,
  OriginRequestPolicy,
} from "aws-cdk-lib/aws-cloudfront";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { S3Origin } from "aws-cdk-lib/aws-cloudfront-origins";
import * as path from "path";

export class HyvatJaHuonotUutisetStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const resourcePrefix = "hyvat-ja-huonot-uutiset";

    const table = new Table(this, "NewsTable", {
      tableName: `${resourcePrefix}-news-table`,
      partitionKey: { name: "id", type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: "ttl",
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const newsProcessorFn = new NodejsFunction(this, "NewsProcessorFunction", {
      functionName: `${resourcePrefix}-news-processor`,
      entry: path.join(__dirname, "..", "lambda", "news-processor.ts"),
      runtime: Runtime.NODEJS_20_X,
      timeout: Duration.minutes(10),
      memorySize: 512,
      environment: {
        TABLE_NAME: table.tableName,
        RESOURCE_PREFIX: resourcePrefix,
      },
    });

    table.grantReadWriteData(newsProcessorFn);
    newsProcessorFn.addToRolePolicy(
      new PolicyStatement({
        actions: ["translate:TranslateText", "comprehend:DetectSentiment"],
        resources: ["*"],
      })
    );

    // const apiFn = new NodejsFunction(this, "ApiFunction", {
    //   functionName: `${resourcePrefix}-api`,
    //   entry: path.join(__dirname, "..", "lambda", "get-news.ts"),
    //   runtime: Runtime.NODEJS_20_X,
    //   timeout: Duration.seconds(10),
    //   memorySize: 256,
    //   environment: {
    //     TABLE_NAME: table.tableName,
    //   },
    // });
    // table.grantReadData(apiFn);

    // const httpApi = new HttpApi(this, "NewsHttpApi", {
    //   apiName: `${resourcePrefix}-http-api`,
    //   corsPreflight: {
    //     allowHeaders: ["Content-Type"],
    //     allowMethods: [CorsHttpMethod.GET],
    //     allowOrigins: ["*"],
    //   },
    // });

    // httpApi.addRoutes({
    //   path: "/news",
    //   methods: [HttpMethod.GET],
    //   integration: new HttpLambdaIntegration("NewsApiIntegration", apiFn),
    // });

    // const rule = new Rule(this, "ScheduleRule", {
    //   ruleName: `${resourcePrefix}-schedule-rule`,
    //   schedule: Schedule.rate(Duration.minutes(15)),
    // });
    // rule.addTarget(new TargetsLambdaFunction(newsProcessorFn));

    // const siteBucket = new Bucket(this, "SiteBucket", {
    //   bucketName: `${resourcePrefix}-frontend-bucket`,
    //   encryption: BucketEncryption.S3_MANAGED,
    //   versioned: false,
    //   blockPublicAccess: undefined,
    //   removalPolicy: RemovalPolicy.DESTROY,
    //   autoDeleteObjects: true,
    // });

    // const distribution = new Distribution(this, "SiteDistribution", {
    //   comment: "CloudFront distribution for frontend",
    //   defaultBehavior: {
    //     origin: new S3Origin(siteBucket),
    //     viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
    //     allowedMethods: AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
    //     cachePolicy: CachePolicy.CACHING_OPTIMIZED,
    //     originRequestPolicy: OriginRequestPolicy.CORS_S3_ORIGIN,
    //   },
    // });

    new CfnOutput(this, "DynamoDBTableName", { value: table.tableName });
    new CfnOutput(this, "ProcessorFunctionName", {
      value: newsProcessorFn.functionName,
    });
    // new CfnOutput(this, "ApiFunctionName", { value: apiFn.functionName });
    // new CfnOutput(this, "HttpApiUrl", { value: httpApi.apiEndpoint });
    // new CfnOutput(this, "CloudFrontUrl", {
    //   value: `https://${distribution.domainName}`,
    // });
    // new CfnOutput(this, "SiteBucketName", { value: siteBucket.bucketName });
  }
}
