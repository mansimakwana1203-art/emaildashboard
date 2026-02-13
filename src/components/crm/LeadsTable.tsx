import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { 
  stageLabels, 
  OpportunityStage 
} from "@/data/mockCrmData";
import { cn } from "@/lib/utils";
import { 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronUp,
  ArrowUpDown,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// --- Types defined outside to prevent "Cannot find name" errors ---
type SortField = 'name' | 'company' | 'stage' | 'dealValue' | 'lastContact';
type SortOrder = 'asc' | 'desc';

export function LeadsTable() {
  // State
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>('lastContact');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // 1. Fetch leads from Supabase on mount
  const fetchLeads = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('leads')
      .select('*');

    if (error) {
      toast.error("Failed to load leads: " + error.message);
    } else {
      setLeads(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // 2. Sorting & Filtering Logic
  const filteredAndSortedLeads = useMemo(() => {
    let result = [...leads];

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        lead =>
          (lead.firstName?.toLowerCase().includes(searchLower)) ||
          (lead.lastName?.toLowerCase().includes(searchLower)) ||
          (lead.email?.toLowerCase().includes(searchLower)) ||
          (lead.company?.toLowerCase().includes(searchLower))
      );
    }

    if (stageFilter !== "all") {
      result = result.filter(lead => lead.stage === stageFilter);
    }

    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
          break;
        case 'company':
          comparison = (a.company || "").localeCompare(b.company || "");
          break;
        case 'stage':
          comparison = (a.stage || "").localeCompare(b.stage || "");
          break;
        case 'dealValue':
          comparison = (a.dealValue || 0) - (b.dealValue || 0);
          break;
        case 'lastContact':
          comparison = new Date(a.lastContact || 0).getTime() - new Date(b.lastContact || 0).getTime();
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [leads, search, stageFilter, sortField, sortOrder]);

  // 3. Helper Functions
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getStageColorClass = (stage: OpportunityStage) => {
    const colorMap: Record<OpportunityStage, string> = {
      new_lead: 'bg-blue-100 text-blue-700 border-blue-200',
      contacted: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      qualified: 'bg-purple-100 text-purple-700 border-purple-200',
      proposal: 'bg-amber-100 text-amber-700 border-amber-200',
      negotiation: 'bg-orange-100 text-orange-700 border-orange-200',
      closed_won: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      closed_lost: 'bg-red-100 text-red-700 border-red-200',
    };
    return colorMap[stage] || 'bg-gray-100 text-gray-700';
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 text-muted-foreground" />;
    return sortOrder === 'asc' ? (
      <ChevronUp className="h-4 w-4 text-primary" />
    ) : (
      <ChevronDown className="h-4 w-4 text-primary" />
    );
  };

  // 4. Render Loading or Table
  if (isLoading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading leads...</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card">
      <div className="p-6 border-b">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <div className="flex items-center gap-3">
            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                {Object.entries(stageLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-2">Name <SortIcon field="name" /></div>
              </TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('company')}>
                <div className="flex items-center gap-2">Company <SortIcon field="company" /></div>
              </TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('stage')}>
                <div className="flex items-center gap-2">Stage <SortIcon field="stage" /></div>
              </TableHead>
              <TableHead className="text-right cursor-pointer" onClick={() => handleSort('dealValue')}>
                <div className="flex items-center justify-end gap-2">Value <SortIcon field="dealValue" /></div>
              </TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('lastContact')}>
                <div className="flex items-center gap-2">Last Contact <SortIcon field="lastContact" /></div>
              </TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">No leads found.</TableCell>
              </TableRow>
            ) : (
              filteredAndSortedLeads.map((lead) => (
                <TableRow key={lead.id} className="hover:bg-muted/50">
                  <TableCell>
                    <p className="font-medium">{lead.firstName} {lead.lastName}</p>
                    <p className="text-xs text-muted-foreground">{lead.jobTitle}</p>
                  </TableCell>
                  <TableCell>{lead.company}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(getStageColorClass(lead.stage))}>
                      {stageLabels[lead.stage as OpportunityStage] || lead.stage}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    ${Number(lead.dealValue || 0).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <p className="text-xs">{lead.email}</p>
                    <p className="text-xs text-muted-foreground">{lead.phone}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    {lead.lastContact ? new Date(lead.lastContact).toLocaleDateString() : 'N/A'}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Eye className="h-4 w-4 mr-2" /> View</DropdownMenuItem>
                        <DropdownMenuItem><Edit className="h-4 w-4 mr-2" /> Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive"><Trash2 className="h-4 w-4 mr-2" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}