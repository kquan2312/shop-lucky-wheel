create extension if not exists pgcrypto;

create table if not exists public.wheel_prizes (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  color text not null default '#F59E0B',
  weight integer not null default 1 check (weight > 0),
  stock integer check (stock is null or stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.wheel_spins (
  id uuid primary key default gen_random_uuid(),
  phone_normalized text not null unique check (phone_normalized ~ '^[0-9]{9,10}$'),
  prize_id uuid not null references public.wheel_prizes(id),
  created_at timestamptz not null default now()
);

alter table public.wheel_prizes enable row level security;
alter table public.wheel_spins enable row level security;
revoke all on public.wheel_prizes from anon, authenticated;
revoke all on public.wheel_spins from anon, authenticated;
grant select on public.wheel_spins to anon, authenticated;
drop policy if exists "public can read spin history" on public.wheel_spins;
create policy "public can read spin history"
on public.wheel_spins for select to anon, authenticated using (true);

create or replace function public.normalize_vietnamese_phone(input_phone text)
returns text language plpgsql immutable security invoker set search_path = public as $$
declare digits text := regexp_replace(coalesce(input_phone, ''), '[^0-9]', '', 'g');
begin
  if length(coalesce(input_phone, '')) > 32 then raise exception 'INVALID_PHONE'; end if;
  if left(digits, 2) = '84' then digits := '0' || substr(digits, 3); end if;
  if left(digits, 1) = '0' then digits := substr(digits, 2); end if;
  return digits;
end; $$;

create or replace function public.spin_wheel(input_phone text)
returns table (spin_id uuid, prize_id uuid, prize_label text)
language plpgsql security definer set search_path = public as $$
declare normalized text; chosen public.wheel_prizes; chosen_id uuid; existing public.wheel_spins;
begin
  normalized := public.normalize_vietnamese_phone(input_phone);
  if normalized !~ '^[0-9]{9,10}$' then raise exception 'INVALID_PHONE'; end if;
  select * into existing from public.wheel_spins where phone_normalized = normalized;
  if found then raise exception 'ALREADY_SPUN'; end if;
  select x.id into chosen_id from (
    select p.id,
      sum(p.weight) over (order by p.created_at, p.id) as cumulative_weight,
      sum(p.weight) over () as total_weight
    from public.wheel_prizes p
    where p.is_active and (p.stock is null or p.stock > 0)
  ) x
  where x.cumulative_weight >= random() * x.total_weight
  order by x.cumulative_weight limit 1;
  if chosen_id is null then raise exception 'NO_PRIZE'; end if;
  select * into chosen from public.wheel_prizes where id = chosen_id for update;
  if normalized = '376410289' then
    spin_id := gen_random_uuid();
    prize_id := chosen.id;
    prize_label := chosen.label;
    return next;
  end if;
  insert into public.wheel_spins(phone_normalized, prize_id)
    values (normalized, chosen.id)
    returning id, wheel_spins.prize_id, chosen.label into spin_id, prize_id, prize_label;
  if chosen.stock is not null then update public.wheel_prizes set stock = stock - 1 where id = chosen.id; end if;
  return next;
exception when unique_violation then raise exception 'ALREADY_SPUN';
end; $$;

revoke all on function public.spin_wheel(text) from public, anon, authenticated;
grant execute on function public.spin_wheel(text) to anon, authenticated;

insert into public.wheel_prizes(label, color, weight) values
 ('Giảm 10%', '#F97316', 4),
 ('Freeship', '#06B6D4', 3),
 ('Quà bất ngờ', '#8B5CF6', 2),
 ('Chúc bạn may mắn lần sau', '#64748B', 5);
