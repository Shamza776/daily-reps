// Cloud sync settings (Supabase). The publishable key is meant to be public:
// row-level security in supabase/schema.sql makes sure each person can only read and write their own progress.
// Leave SUPABASE_URL empty to turn sync off and keep everything on the device.
window.REPS_CONFIG = {
  SUPABASE_URL: "https://hbjxhtmcvlrepqtmsbwh.supabase.co",
  SUPABASE_KEY: "sb_publishable_77RfrU9vvCUQZtkEONwNgA_93l9gPPK",
  // Sign-in with GitHub needs the GitHub provider switched on in Supabase (Authentication → Providers).
  GITHUB_LOGIN: false,
  // Show a box for a 6-digit code. Needs {{ .Token }} in the Supabase email templates (custom SMTP required on new free projects).
  EMAIL_CODE: false
};
