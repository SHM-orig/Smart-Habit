// Mock Supabase client for development without database
let mockHabits: any[] = [];
let mockProfile = {
  id: 'mock-user-id',
  first_name: 'Demo',
  last_name: 'User',
  daily_streak: 0,
  last_streak_date: null
};

export const supabase = {
  auth: {
    getUser: async () => ({
      data: {
        user: {
          id: 'mock-user-id',
          email: 'user@example.com'
        }
      }
    }),
    signOut: async () => ({})
  },
  from: (table: string) => {
    if (table === 'profiles') {
      return {
        select: () => ({
          eq: () => ({
            single: async () => ({ data: mockProfile })
          })
        }),
        update: (data: any) => ({
          eq: () => ({
            then: async (resolve: any) => {
              mockProfile = { ...mockProfile, ...data };
              return resolve({ data: mockProfile });
            }
          })
        })
      };
    }
    
    if (table === 'habits') {
      return {
        select: () => ({
          eq: () => ({
            order: async () => ({ data: mockHabits })
          })
        }),
        insert: (data: any) => ({
          select: () => ({
            then: async (resolve: any) => {
              const newHabit = { ...data[0], id: Date.now(), created_at: new Date().toISOString() };
              mockHabits.unshift(newHabit);
              return resolve({ data: [newHabit] });
            }
          })
        }),
        update: (data: any) => ({
          eq: () => ({
            then: async (resolve: any) => {
              const id = parseInt(data.id || '0');
              mockHabits = mockHabits.map(h => h.id === id ? { ...h, ...data } : h);
              return resolve({ data });
            }
          })
        }),
        delete: () => ({
          eq: () => ({
            then: async (resolve: any) => {
              const id = parseInt('0');
              mockHabits = mockHabits.filter(h => h.id !== id);
              return resolve({ error: null });
            }
          })
        })
      };
    }
    
    return {
      select: () => ({ eq: () => ({ single: async () => ({ data: null }) }) }),
      insert: () => ({ select: () => ({ then: async () => ({ data: [] }) }) }),
      update: () => ({ eq: () => ({ then: async () => ({ data: null }) }) }),
      delete: () => ({ eq: () => ({ then: async () => ({ error: null }) }) })
    };
  }
};
