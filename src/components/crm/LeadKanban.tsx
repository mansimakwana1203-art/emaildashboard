import { useState } from "react";
import { 
  Lead, 
  OpportunityStage, 
  mockLeads, 
  stageLabels, 
  stageColors 
} from "@/data/mockCrmData";
import { cn } from "@/lib/utils";
import { GripVertical, Mail, Phone, Building2, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface LeadCardProps {
  lead: Lead;
  onDragStart: (e: React.DragEvent, lead: Lead) => void;
}

function LeadCard({ lead, onDragStart }: LeadCardProps) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, lead)}
      className="group cursor-grab active:cursor-grabbing bg-card border rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-primary/50"
    >
      <div className="flex items-start gap-2">
        <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium truncate">
              {lead.firstName} {lead.lastName}
            </h4>
            <Badge 
              variant="outline" 
              className={cn(
                "text-xs",
                lead.priority === 'high' && "border-red-500 text-red-600",
                lead.priority === 'medium' && "border-amber-500 text-amber-600",
                lead.priority === 'low' && "border-muted-foreground"
              )}
            >
              {lead.priority}
            </Badge>
          </div>
          
          <div className="space-y-1.5 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Building2 className="h-3.5 w-3.5" />
              <span className="truncate">{lead.company}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5" />
              <span className="truncate">{lead.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground">
                ${lead.dealValue.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {new Date(lead.lastContact).toLocaleDateString()}
            </span>
            <Badge variant="secondary" className="text-xs">
              {lead.interactionType}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

interface KanbanColumnProps {
  stage: OpportunityStage;
  leads: Lead[];
  onDragStart: (e: React.DragEvent, lead: Lead) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, stage: OpportunityStage) => void;
}

function KanbanColumn({ stage, leads, onDragStart, onDragOver, onDrop }: KanbanColumnProps) {
  const totalValue = leads.reduce((sum, lead) => sum + lead.dealValue, 0);

  return (
    <div
      className="flex-shrink-0 w-80 bg-muted/30 rounded-xl p-4"
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, stage)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={cn("w-3 h-3 rounded-full", stageColors[stage])} />
          <h3 className="font-semibold">{stageLabels[stage]}</h3>
          <Badge variant="secondary" className="ml-1">{leads.length}</Badge>
        </div>
      </div>
      
      <div className="text-sm text-muted-foreground mb-4">
        ${totalValue.toLocaleString()} total value
      </div>

      <div className="space-y-3 min-h-[200px]">
        {leads.map((lead) => (
          <LeadCard 
            key={lead.id} 
            lead={lead} 
            onDragStart={onDragStart}
          />
        ))}
      </div>
    </div>
  );
}

export function LeadKanban() {
  const [leads, setLeads] = useState<Lead[]>(mockLeads);
  const [draggedLead, setDraggedLead] = useState<Lead | null>(null);

  const stages: OpportunityStage[] = [
    'new_lead',
    'contacted',
    'qualified',
    'proposal',
    'negotiation',
    'closed_won',
    'closed_lost',
  ];

  const handleDragStart = (e: React.DragEvent, lead: Lead) => {
    setDraggedLead(lead);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, newStage: OpportunityStage) => {
    e.preventDefault();
    
    if (draggedLead) {
      setLeads(prevLeads =>
        prevLeads.map(lead =>
          lead.id === draggedLead.id
            ? { ...lead, stage: newStage, updatedAt: new Date().toISOString() }
            : lead
        )
      );
      setDraggedLead(null);
    }
  };

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold">Lead Pipeline</h3>
        <p className="text-sm text-muted-foreground">
          Drag and drop leads between stages
        </p>
      </div>

      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max">
          {stages.map((stage) => (
            <KanbanColumn
              key={stage}
              stage={stage}
              leads={leads.filter((lead) => lead.stage === stage)}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
