import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateProjectMembers } from "../features/workspaceSlice";
import { X, Check } from "lucide-react";
import toast from "react-hot-toast";

export default function ManageProjectTeamDialog({ showDialog, setShowDialog, currentProject }) {
    const members = useSelector((state) => state.workspace.members || []);
    const dispatch = useDispatch();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        if (currentProject && showDialog) {
            // Get current members array which might be full objects or just IDs depending on how it was mapped
            const currentMembers = currentProject.team_members || currentProject.teamMembers || currentProject.members || [];
            
            // Map to IDs
            const currentIds = currentMembers.map(m => typeof m === 'string' ? m : (m.user?.id || m.id));
            setSelectedIds(currentIds.filter(Boolean));
        }
    }, [currentProject, showDialog]);

    const handleToggleMember = (memberId) => {
        setSelectedIds(prev => 
            prev.includes(memberId) 
                ? prev.filter(id => id !== memberId)
                : [...prev, memberId]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        toast.loading("Updating team members...");

        try {
            await dispatch(updateProjectMembers({ 
                projectId: currentProject.id, 
                teamMembers: selectedIds 
            })).unwrap();
            
            toast.dismiss();
            toast.success("Team updated successfully!");
            setShowDialog(false);
        } catch (err) {
            console.error("Failed to update team:", err);
            toast.dismiss();
            toast.error("Failed to update team members.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return showDialog ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 dark:bg-black/60 backdrop-blur">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-lg shadow-lg w-full max-w-md p-6 text-zinc-900 dark:text-white relative">
                <button 
                    onClick={() => setShowDialog(false)} 
                    className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                >
                    <X className="size-5" />
                </button>
                
                <h2 className="text-xl font-bold mb-4">Manage Team Members</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                        {members.length === 0 ? (
                            <p className="text-sm text-zinc-500">No workspace members found.</p>
                        ) : (
                            members.map((member) => {
                                const memberId = member?.user?.id || member?.id;
                                const isSelected = selectedIds.includes(memberId);
                                const memberName = member?.user?.name || member?.name || member?.email || member?.user?.email || "Unknown User";

                                return (
                                    <div 
                                        key={memberId || Math.random()} 
                                        onClick={() => handleToggleMember(memberId)}
                                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                                            isSelected 
                                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10' 
                                                : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-sm font-medium">
                                                {memberName.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-sm font-medium">{memberName}</span>
                                        </div>
                                        <div className={`size-5 rounded border flex items-center justify-center ${
                                            isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'border-zinc-300 dark:border-zinc-700'
                                        }`}>
                                            {isSelected && <Check className="size-3.5" />}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                        <button 
                            type="button" 
                            onClick={() => setShowDialog(false)} 
                            className="rounded border border-zinc-300 dark:border-zinc-700 px-5 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition" 
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={isSubmitting} 
                            className="rounded px-5 py-2 text-sm bg-gradient-to-br from-blue-500 to-blue-600 hover:opacity-90 text-white transition disabled:opacity-50" 
                        >
                            {isSubmitting ? "Saving..." : "Save Team"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    ) : null;
}
