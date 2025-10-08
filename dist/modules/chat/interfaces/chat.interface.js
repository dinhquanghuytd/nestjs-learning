"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomType = exports.MessageType = void 0;
exports.isValidMessageType = isValidMessageType;
exports.isValidRoomType = isValidRoomType;
var MessageType;
(function (MessageType) {
    MessageType["TEXT"] = "text";
    MessageType["IMAGE"] = "image";
    MessageType["FILE"] = "file";
    MessageType["SYSTEM"] = "system";
})(MessageType || (exports.MessageType = MessageType = {}));
var RoomType;
(function (RoomType) {
    RoomType["PUBLIC"] = "public";
    RoomType["PRIVATE"] = "private";
    RoomType["GROUP"] = "group";
})(RoomType || (exports.RoomType = RoomType = {}));
function isValidMessageType(type) {
    return Object.values(MessageType).includes(type);
}
function isValidRoomType(type) {
    return Object.values(RoomType).includes(type);
}
//# sourceMappingURL=chat.interface.js.map