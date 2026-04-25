// ==================== SUPABASE CONFIG ====================
// AdmitSphere - Supabase Client Configuration
// 
// IMPORTANT: Replace these with your actual Supabase project credentials
// Get them from: https://supabase.com/dashboard → Settings → API
// ============================================================

const SUPABASE_URL = 'https://igqarebcnswsvxwlftav.supabase.co';  // ← Replace this
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlncWFyZWJjbnN3c3Z4d2xmdGF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1OTMyOTMsImV4cCI6MjA5MjE2OTI5M30.75Um9tTPMkyq_WbPWg1UxLfFhfWbrAYFZXS2wP0-TrQ';                    // ← Replace this

// Initialize Supabase client
// The UMD bundle already declares global `supabase` — we reassign it to the client instance
supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==================== AUTH HELPERS ====================

/**
 * Get the current logged-in user session
 */
async function getSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) {
        console.error('Session error:', error);
        return null;
    }
    return session;
}

/**
 * Get current user
 */
async function getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
        console.error('Get user error:', error);
        return null;
    }
    return user;
}

/**
 * Get user profile from the users table
 */
async function getUserProfile() {
    const user = await getCurrentUser();
    if (!user) return null;
    
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();
    
    if (error) {
        console.error('Profile fetch error:', error);
        return null;
    }
    return data;
}

/**
 * Check if user profile is complete enough to apply
 */
async function isProfileComplete() {
    const profile = await getUserProfile();
    if (!profile) return { complete: false, percentage: 0, missing: ['Login required'] };
    
    const required = [
        { field: 'full_name', label: 'Full Name' },
        { field: 'phone', label: 'Phone Number' },
        { field: 'date_of_birth', label: 'Date of Birth' },
        { field: 'gender', label: 'Gender' },
        { field: 'city', label: 'City' },
        { field: 'state', label: 'State' },
        { field: 'pincode', label: 'Pincode' },
    ];
    
    const missing = required.filter(r => !profile[r.field] || profile[r.field].toString().trim() === '');
    const percentage = Math.round(((required.length - missing.length) / required.length) * 100);
    
    // Also check if they have at least one academic detail
    const { data: academics } = await supabase
        .from('academic_details')
        .select('id')
        .eq('user_id', profile.id)
        .limit(1);
    
    if (!academics || academics.length === 0) {
        missing.push({ field: 'academic', label: 'Academic Details (at least one)' });
    }
    
    // Check if at least one document uploaded
    const { data: docs } = await supabase
        .from('user_documents')
        .select('id')
        .eq('user_id', profile.id)
        .limit(1);
    
    if (!docs || docs.length === 0) {
        missing.push({ field: 'documents', label: 'Documents (at least one)' });
    }
    
    const totalChecks = required.length + 2; // +2 for academics and documents
    const completedChecks = totalChecks - missing.length;
    const finalPercentage = Math.round((completedChecks / totalChecks) * 100);
    
    return {
        complete: missing.length === 0,
        percentage: finalPercentage,
        missing: missing.map(m => m.label),
        profile
    };
}

/**
 * Listen for auth state changes
 */
function onAuthStateChange(callback) {
    supabase.auth.onAuthStateChange((event, session) => {
        callback(event, session);
    });
}

/**
 * Upload file to Supabase storage
 */
async function uploadFile(bucket, path, file) {
    const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, { 
            upsert: true,
            cacheControl: '3600' 
        });
    
    if (error) {
        console.error('Upload error:', error);
        throw error;
    }
    return data;
}

/**
 * Get public URL for a file in storage
 */
function getPublicUrl(bucket, path) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
}

/**
 * Get signed URL for private file
 */
async function getSignedUrl(bucket, path, expiresIn = 3600) {
    const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, expiresIn);
    
    if (error) {
        console.error('Signed URL error:', error);
        return null;
    }
    return data.signedUrl;
}

console.log('[AdmitSphere] Supabase client initialized');
