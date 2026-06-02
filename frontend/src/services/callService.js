import api from "./api";

export const sendOffer = (targetUserId, sdp, callType) =>
  api.post("/calls/offer", {
    target_user_id: targetUserId,
    sdp,
    call_type: callType,
  });

export const sendAnswer = (targetUserId, sdp) =>
  api.post("/calls/answer", { target_user_id: targetUserId, sdp });

export const sendIceCandidate = (targetUserId, candidate, mid) =>
  api.post("/calls/ice-candidate", {
    target_user_id: targetUserId,
    candidate,
    mid,
  });

export const sendHangup = (targetUserId) =>
  api.post("/calls/hangup", { target_user_id: targetUserId });
