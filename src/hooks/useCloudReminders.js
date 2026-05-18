import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function useCloudReminders() {
  const queryClient = useQueryClient();

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ['reminders'],
    queryFn: () => base44.entities.Reminder.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Reminder.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const removeMutation = useMutation({
    mutationFn: (id) => base44.entities.Reminder.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Reminder.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const archive = (id) => updateMutation.mutateAsync({ id, data: { archived: true, archived_date: new Date().toISOString(), is_active: false } });
  const revive = (id) => updateMutation.mutateAsync({ id, data: { archived: false, archived_date: null, is_active: true } });

  return {
    reminders,
    isLoading,
    create: (data) => createMutation.mutateAsync(data),
    remove: (id) => removeMutation.mutateAsync(id),
    update: (id, data) => updateMutation.mutateAsync({ id, data }),
    archive,
    revive,
  };
}