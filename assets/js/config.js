/* Shared labels, colours and CSV filenames for the story. */
export const d3 = window.d3;
export const COLOURS = {
  blue: "#56adff",
  teal: "#62dfd4",
  purple: "#b3a0ff",
  grey: "#8da5c8",
};
export const SEX_COLOURS = { Male: COLOURS.blue, Female: COLOURS.purple };
export const STATES = {
  ACT: "ACT",
  NSW: "New South Wales",
  NT: "Northern Territory",
  Qld: "Queensland",
  SA: "South Australia",
  Tas: "Tasmania",
  Vic: "Victoria",
  WA: "Western Australia",
};
export const AGE_ORDER = [
  "0-7",
  "8-16",
  "17-25",
  "26-39",
  "40-64",
  "65-74",
  "75+",
];
export const FN_AGE_ORDER = ["0-7", "8-16", "17-25", "26-39", "40-64", "65+"];
export const AREAS = ["Major Cities", "Regional", "Remote"];
export const GROUPS = ["First Nations people", "Non-Indigenous"];
export const YEARS = d3.range(2011, 2022);
export const FILES = {
  national: "rates_national_year.csv",
  states: "rates_state_year.csv",
  ages: "rates_national_age_sex.csv",
  firstNations: "rates_first_nations_year.csv",
  ratios: "rates_first_nations_ratio.csv",
  remoteGroups: "rates_first_nations_remoteness.csv",
  remote: "rates_national_remoteness.csv",
  firstNationsAge: "rates_first_nations_age.csv",
  road: "rates_national_road_user.csv",
  stateRoad: "rates_state_road_user.csv",
};
export const ROAD_GROUPS = [
  "Car occupants",
  "Motorcyclist",
  "Pedal cyclist",
  "Pedestrian",
  "Pick-up truck or van occupant",
  "Heavy transport occupants",
  "Bus occupant",
  "Other or unknown",
];
export const ROAD_LABELS = {
  "Car occupants": "Car occupants",
  Motorcyclist: "Motorcyclists",
  "Pedal cyclist": "Pedal cyclists",
  Pedestrian: "Pedestrians",
  "Pick-up truck or van occupant": "Pick-up / van",
  "Heavy transport occupants": "Heavy transport",
  "Bus occupant": "Bus occupants",
  "Other or unknown": "Other / unknown",
};
export const number = (value) =>
  value == null ? "Not reported" : d3.format(",")(value);
export const decimal = (value) =>
  value == null ? "Not reported" : d3.format(",.1f")(value);
export const precise = (value) =>
  value == null ? "Not reported" : d3.format(",.2f")(value);
export const ageLabel = (value) => value.replace("-", "–");
export const roadColour = (name) =>
  name === "Pedal cyclist"
    ? COLOURS.teal
    : name === "Pedestrian"
      ? COLOURS.purple
      : COLOURS.blue;
