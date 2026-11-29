// Shared shape for the per-faction muster checks; the roster-wide findings report was removed.
export interface RosterFinding {code:string;severity:'error'|'warning'|'info';message:string;unit?:string}
