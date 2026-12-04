/* Register companion chart modules as they are integrated. */
import { trendChart } from "./trend.js?v=20261204b";
import { nationalContext } from "./national-context.js?v=20261204b";
import { stateCharts } from "./states.js?v=20261204b";
import { firstNationsCharts, firstNationsAgeChart } from "./firstnations.js?v=20261204b";

export const chartExtensions = {
  trendChart,
  nationalContext,
  stateCharts,
  firstNationsCharts,
  firstNationsAgeChart,
};
