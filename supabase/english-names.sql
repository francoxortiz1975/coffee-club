-- Sumay: new accounts start with an English name. Run once in the SQL Editor of the Sumay project.
create or replace function public.english_default_profile() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  coffees text[] := array['espresso','cappuccino','cortado','latte','mocha','americano','macchiato','flatwhite','ristretto','affogato','doppio','bombon'];
  titles text[] := array['Lover','King','Queen','Master','Fan','Addict','Hunter','Guru','Bohemian','Wizard','Barista'];
  names text[] := array['Anonymous Sipper','Curious Taster','Coffee Bohemian','Coffee Seeker','Aroma Lover'];
  candidate text;
begin
  new.nombre := names[1 + floor(random() * array_length(names, 1))::int];
  loop
    candidate := coffees[1 + floor(random() * array_length(coffees, 1))::int]
      || titles[1 + floor(random() * array_length(titles, 1))::int]
      || (10 + floor(random() * 9990))::int;
    exit when not exists (select 1 from public.profiles where username = candidate);
  end loop;
  new.username := candidate;
  return new;
end $$;

drop trigger if exists zz_english_default_profile on public.profiles;
create trigger zz_english_default_profile before insert on public.profiles
  for each row execute function public.english_default_profile();

-- Accounts that still have a Spanish default name
update public.profiles
set nombre = (array['Anonymous Sipper','Curious Taster','Coffee Bohemian','Coffee Seeker','Aroma Lover'])[1 + floor(random() * 5)::int]
where nombre ~* '^(Cafetero|Catador|Bohemio|Buscador|Amante) ';
