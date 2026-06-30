<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use App\Models\Lead;
use App\Models\PipelineStage;
use App\Models\PipelineLead;
#[Signature('app:migrate-leads-to-pipeline')]
#[Description('Command description')]
class MigrateLeadsToPipeline extends Command
{
    /**
     * Execute the console command.
     */
    public function handle()
    {
        $statusMapping = [
            'new' => 'Nouveau',
            'contacted' => 'Contacté',
            'negotiation' => 'Négociation',
            'converted' => 'Converti',
            'lost' => 'Perdu'
        ];
        
        $leads = Lead::all();
        $count = 0;
        
        foreach ($leads as $lead) {
            $stageName = $statusMapping[$lead->status] ?? 'Nouveau';
            $stage = PipelineStage::where('name', $stageName)->first();
            
            if ($stage) {
                PipelineLead::updateOrCreate(
                    ['lead_id' => $lead->id],
                    [
                        'stage_id' => $stage->id,
                        'moved_at' => $lead->created_at
                    ]
                );
                $count++;
            }
        }
        
        $this->info("Migrated {$count} leads to pipeline");
    }
}