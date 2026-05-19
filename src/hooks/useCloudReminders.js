import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function useCloudReminders() {
  const queryClient = useQueryClient();

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ['reminders'],
    queryFn: () => base44.entities.Reminder.list('-created_date'),
  });

  const setReminders = (updater) =>
    queryClient.setQueryData(['reminders'], (old = []) =>
      typeof updater === 'function' ? updater(old) : updater
    );

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Reminder.create(data),
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: ['reminders'] });
      const prev = queryClient.getQueryData(['reminders']);
      const optimistic = { ...data, id: `optimistic-${Date.now()}`, created_date: new Date().toISOString(), _optimistic: true };
      setReminders((old) => [optimistic, ...old]);
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) setReminders(ctx.prev); },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const removeMutation = useMutation({
    mutationFn: (id) => base44.entities.Reminder.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['reminders'] });
      const prev = queryClient.getQueryData(['reminders']);
      setReminders((old) => old.filter((r) => r.id !== id));
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) setReminders(ctx.prev); },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Reminder.update(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['reminders'] });
      const prev = queryClient.getQueryData(['reminders']);
      setReminders((old) => old.map((r) => (r.id === id ? { ...r, ...data } : r)));
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) setReminders(ctx.prev); },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const deleteAllMutation = useMutation({
    mutationFn: async (ids) => {
      await Promise.all(ids.map((id) => base44.entities.Reminder.delete(id)));
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['reminders'] });
      const prev = queryClient.getQueryData(['reminders']);
      setReminders([]);
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) setReminders(ctx.prev); },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const archive = (id) =>
    updateMutation.mutateAsync({ id, data: { archived: true, archived_date: new Date().toISOString(), is_active: false } });
  const revive = (id) =>
    updateMutation.mutateAsync({ id, data: { archived: false, archived_date: null, is_active: true } });

  return {
    reminders,
    isLoading,
    create: (data) => createMutation.mutateAsync(data),
    remove: (id) => removeMutation.mutateAsync(id),
    update: (id, data) => updateMutation.mutateAsync({ id, data }),
    archive,
    revive,
    deleteAll: () => deleteAllMutation.mutateAsync(reminders.map((r) => r.id)),
  };
}