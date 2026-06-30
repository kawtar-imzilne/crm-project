<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('objective_lead', function (Blueprint $table) {
            $table->unsignedBigInteger('objective_id');
            $table->unsignedBigInteger('lead_id');
            $table->timestamps();

            $table->primary(['objective_id', 'lead_id']);

            $table->foreign('objective_id')->references('id')->on('objectives')->onDelete('cascade');
            $table->foreign('lead_id')->references('id')->on('leads')->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('objective_lead');
    }
};
