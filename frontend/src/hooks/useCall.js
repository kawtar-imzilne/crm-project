import { useState, useRef, useCallback, useEffect } from "react";
import echo from "../echo";
import { useAuth } from "../context/AuthContext";
import {
  sendOffer,
  sendAnswer,
  sendIceCandidate,
  sendHangup,
} from "../services/callService";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export default function useCall() {
  const { user } = useAuth();
  const [callState, setCallState] = useState("idle");
  const [incomingCall, setIncomingCall] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const pcRef = useRef(null);
  const currentPeerRef = useRef(null);
  const pendingCandidatesRef = useRef([]);

  const cleanupMedia = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    setLocalStream(null);
    setRemoteStream(null);
    remoteStreamRef.current = null;
  }, []);

  const closePeerConnection = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    pendingCandidatesRef.current = [];
    currentPeerRef.current = null;
  }, []);

  const endCall = useCallback(async () => {
    if (currentPeerRef.current) {
      try {
        await sendHangup(currentPeerRef.current);
      } catch {}
    }
    closePeerConnection();
    cleanupMedia();
    setCallState("idle");
    setIncomingCall(null);
  }, [closePeerConnection, cleanupMedia]);

  const toggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  }, []);

  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  }, []);

  const addIceCandidates = useCallback((pc, candidates) => {
    candidates.forEach((c) => {
      if (pc.remoteDescription) {
        pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
      }
    });
    pendingCandidatesRef.current = [];
  }, []);

  const createPeerConnection = useCallback(
    (remoteUserId, isCaller) => {
      closePeerConnection();
      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcRef.current = pc;
      currentPeerRef.current = remoteUserId;

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current);
        });
      }

      pc.onicecandidate = (e) => {
        if (e.candidate && currentPeerRef.current) {
          sendIceCandidate(
            currentPeerRef.current,
            e.candidate.candidate,
            e.candidate.sdpMid
          ).catch(() => {});
        }
      };

      pc.ontrack = (e) => {
        if (e.streams[0]) {
          remoteStreamRef.current = e.streams[0];
          setRemoteStream(e.streams[0]);
        }
      };

      pc.oniceconnectionstatechange = () => {
        if (
          pc.iceConnectionState === "disconnected" ||
          pc.iceConnectionState === "failed"
        ) {
          endCall();
        }
      };

      if (isCaller) {
        pc.createDataChannel("chat");
      }

      return pc;
    },
    [closePeerConnection, endCall]
  );

  const startCall = useCallback(
    async (targetUserId, callType) => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: callType === "video",
        });
        localStreamRef.current = stream;
        setLocalStream(stream);
        setIsMuted(false);
        setIsVideoOff(false);
      } catch {
        alert("Impossible d'accéder au microphone/caméra.");
        return;
      }

      setCallState("calling");

      try {
        const pc = createPeerConnection(targetUserId, true);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        await sendOffer(targetUserId, offer.sdp, callType);

        setCallState("ringing");
      } catch {
        endCall();
      }
    },
    [createPeerConnection, endCall]
  );

  const acceptCall = useCallback(async () => {
    if (!incomingCall) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: incomingCall.callType === "video",
      });
      localStreamRef.current = stream;
      setLocalStream(stream);
      setIsMuted(false);
      setIsVideoOff(false);
    } catch {
      alert("Impossible d'accéder au microphone/caméra.");
      return;
    }

    const pc = createPeerConnection(incomingCall.callerId, false);
    setCallState("connecting");

    await pc.setRemoteDescription(
      new RTCSessionDescription({ type: "offer", sdp: incomingCall.sdp })
    );

    addIceCandidates(pc, pendingCandidatesRef.current);

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    await sendAnswer(incomingCall.callerId, answer.sdp);

    setCallState("connected");
    setIncomingCall(null);
  }, [incomingCall, createPeerConnection, addIceCandidates]);

  const rejectCall = useCallback(() => {
    if (incomingCall) {
      sendHangup(incomingCall.callerId).catch(() => {});
    }
    setIncomingCall(null);
    setCallState("idle");
  }, [incomingCall]);

  const handleIncomingOffer = useCallback(
    async (e) => {
      if (callState !== "idle") {
        sendHangup(e.callerId).catch(() => {});
        return;
      }
      setCallState("ringing");
      setIncomingCall({
        callerId: e.callerId,
        callerName: e.callerName,
        sdp: e.sdp,
        callType: e.callType,
      });

      const pc = createPeerConnection(e.callerId, false);
      try {
        await pc.setRemoteDescription(
          new RTCSessionDescription({ type: "offer", sdp: e.sdp })
        );
      } catch {
        setCallState("idle");
        setIncomingCall(null);
      }
    },
    [callState, createPeerConnection]
  );

  const handleAnswer = useCallback(
    async (e) => {
      if (pcRef.current && callState === "ringing") {
        try {
          await pcRef.current.setRemoteDescription(
            new RTCSessionDescription({ type: "answer", sdp: e.sdp })
          );
          addIceCandidates(pcRef.current, pendingCandidatesRef.current);
          setCallState("connected");
        } catch {
          endCall();
        }
      }
    },
    [callState, addIceCandidates, endCall]
  );

  const handleIceCandidate = useCallback(
    (e) => {
      const candidate = new RTCIceCandidate({
        candidate: e.candidate,
        sdpMid: e.mid,
      });
      if (pcRef.current?.remoteDescription) {
        pcRef.current.addIceCandidate(candidate).catch(() => {});
      } else {
        pendingCandidatesRef.current.push(candidate);
      }
    },
    []
  );

  useEffect(() => {
    if (!user) return;

    const channel = echo.private(`user.${user.id}`);

    channel.listen(".CallOffer", handleIncomingOffer);
    channel.listen(".CallAnswer", handleAnswer);
    channel.listen(".CallIceCandidate", handleIceCandidate);
    channel.listen(".CallHangup", () => {
      closePeerConnection();
      cleanupMedia();
      setCallState("idle");
      setIncomingCall(null);
    });

    return () => {
      channel.stopListening(".CallOffer");
      channel.stopListening(".CallAnswer");
      channel.stopListening(".CallIceCandidate");
      channel.stopListening(".CallHangup");
      echo.leave(`user.${user.id}`);
    };
  }, [user, handleIncomingOffer, handleAnswer, handleIceCandidate]);

  useEffect(() => {
    return () => {
      closePeerConnection();
      cleanupMedia();
    };
  }, []);

  return {
    callState,
    incomingCall,
    localStream,
    remoteStream,
    isMuted,
    isVideoOff,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo,
  };
}
