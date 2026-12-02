import { authHandlers } from "./auth"
import { campusEventHandlers } from "./campus-events"
import { academicHandlers } from "./academic"

export const handlers = [...authHandlers, ...campusEventHandlers, ...academicHandlers]
