-- Revoke anon execute privileges on goal API token RPCs (authenticated-only)
revoke all on function public.provision_goal_api_token(bigint, text, text) from anon;
revoke all on function public.revoke_goal_api_token(bigint) from anon;
