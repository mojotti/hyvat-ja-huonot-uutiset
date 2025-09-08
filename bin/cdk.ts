#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { HyvatJaHuonotUutisetStack } from "../lib/hyvat-ja-huonot-uutiset-stack";

const app = new cdk.App();
new HyvatJaHuonotUutisetStack(app, "HyvatJaHuonotUutisetStack", {
  description:
    "Stack for Finnish news translation, sentiment, storage, API, and frontend.",
});
