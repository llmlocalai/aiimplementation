// The interactive widgets a lesson can list in its "widgets" field.
import FailureMath from "./FailureMath";
import CacheCost from "./CacheCost";
import Micrograd from "./Micrograd";
import Neuron from "./Neuron";
import Attention from "./Attention";
import SoftmaxTemp from "./SoftmaxTemp";
import LossCurve from "./LossCurve";

export const WIDGETS = {
  "failure-math": FailureMath,
  "cache-cost": CacheCost,
  micrograd: Micrograd,
  neuron: Neuron,
  attention: Attention,
  "softmax-temp": SoftmaxTemp,
  "loss-curve": LossCurve,
};
