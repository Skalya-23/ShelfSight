export type RoboflowPrediction = {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number; // 0..1
  class: string;      // label
};

export type RoboflowResponse = {
  predictions: RoboflowPrediction[];
  image?: { width: number; height: number };
};
