// Maps each "Recursive self-improvement" concept id to its interactive diagram.
import ImprovementLadder from "./ImprovementLadder";
import Dreaming from "./Dreaming";
import SkillEvals from "./SkillEvals";
import PassK from "./PassK";
import ShrinkingHarness from "./ShrinkingHarness";
import AgentPatterns from "./AgentPatterns";
import GoodhartDrift from "./GoodhartDrift";
import WeeklySetup from "./WeeklySetup";

export const IMPROVE_DIAGRAMS = {
  "improvement-loop": ImprovementLadder,
  "memory-dreaming": Dreaming,
  "self-improving-skills": SkillEvals,
  "eval-loops": PassK,
  "shrinking-harness": ShrinkingHarness,
  "agents-improving-agents": AgentPatterns,
  "limits-safety": GoodhartDrift,
  "apply-it": WeeklySetup,
};
