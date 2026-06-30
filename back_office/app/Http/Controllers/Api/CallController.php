<?php

namespace App\Http\Controllers\Api;

use App\Events\CallAnswer;
use App\Events\CallHangup;
use App\Events\CallIceCandidate;
use App\Events\CallOffer;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class CallController extends Controller
{
    public function offer(Request $request)
    {
        $request->validate([
            'target_user_id' => 'required|exists:users,id',
            'sdp' => 'required|string',
            'call_type' => 'required|in:audio,video',
        ]);

        $user = auth()->user();

        broadcast(new CallOffer(
            $user->id,
            $user->name,
            $request->sdp,
            $request->call_type,
            $request->target_user_id
        ));

        return response()->json(['success' => true]);
    }

    public function answer(Request $request)
    {
        $request->validate([
            'target_user_id' => 'required|exists:users,id',
            'sdp' => 'required|string',
        ]);

        $user = auth()->user();

        broadcast(new CallAnswer(
            $user->id,
            $request->sdp,
            $request->target_user_id
        ));

        return response()->json(['success' => true]);
    }

    public function iceCandidate(Request $request)
    {
        $request->validate([
            'target_user_id' => 'required|exists:users,id',
            'candidate' => 'required|string',
            'mid' => 'required|string',
        ]);

        broadcast(new CallIceCandidate(
            $request->candidate,
            $request->mid,
            $request->target_user_id
        ));

        return response()->json(['success' => true]);
    }

    public function hangup(Request $request)
    {
        $request->validate([
            'target_user_id' => 'required|exists:users,id',
        ]);

        broadcast(new CallHangup($request->target_user_id));

        return response()->json(['success' => true]);
    }
}
