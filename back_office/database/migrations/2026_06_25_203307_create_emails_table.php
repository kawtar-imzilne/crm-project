<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('emails', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->nullable()->constrained()->nullOnDelete();
            $table->string('gmail_message_id')->nullable()->unique();
            $table->string('gmail_thread_id')->nullable();
            $table->string('sender_email');
            $table->string('sender_name')->nullable();
            $table->string('receiver_email');
            $table->string('receiver_name')->nullable();
            $table->string('subject');
            $table->longText('body');
            $table->text('body_text')->nullable();
            $table->enum('direction', ['incoming', 'outgoing']);
            $table->boolean('is_read')->default(false);
            $table->foreignId('sent_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->json('attachments')->nullable();
            $table->json('headers')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('emails');
    }
};
