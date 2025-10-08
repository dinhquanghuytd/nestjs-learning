"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRole = exports.UserStatus = void 0;
exports.isValidUserStatus = isValidUserStatus;
exports.isValidUserRole = isValidUserRole;
var UserStatus;
(function (UserStatus) {
    UserStatus["ACTIVE"] = "active";
    UserStatus["INACTIVE"] = "inactive";
    UserStatus["PENDING"] = "pending";
    UserStatus["SUSPENDED"] = "suspended";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
var UserRole;
(function (UserRole) {
    UserRole["USER"] = "user";
    UserRole["ADMIN"] = "admin";
    UserRole["MODERATOR"] = "moderator";
})(UserRole || (exports.UserRole = UserRole = {}));
function isValidUserStatus(status) {
    return Object.values(UserStatus).includes(status);
}
function isValidUserRole(role) {
    return Object.values(UserRole).includes(role);
}
//# sourceMappingURL=user.interface.js.map