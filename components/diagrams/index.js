// Maps a concept id to its interactive diagram.
import LoopTrace from "./LoopTrace";
import ToolCallAnatomy from "./ToolCallAnatomy";
import ContextFill from "./ContextFill";
import Disclosure from "./Disclosure";
import MemoryLayers from "./MemoryLayers";
import FleetPatterns from "./FleetPatterns";
import VerifyLoop from "./VerifyLoop";
import PermissionPipeline from "./PermissionPipeline";

export const DIAGRAMS = {
  "the-loop": LoopTrace,
  "tool-calls": ToolCallAnatomy,
  "context-window": ContextFill,
  "load-on-demand": Disclosure,
  memory: MemoryLayers,
  subagents: FleetPatterns,
  verification: VerifyLoop,
  "permissions-hooks": PermissionPipeline,
};
