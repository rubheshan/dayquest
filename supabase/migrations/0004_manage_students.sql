-- User Management module: remove a student from a class and edit their name.
-- Only adds two functions. Existing tables, data and rules stay the same.
-- Safe to run more than once.
begin;

-- Takes a student out of the signed-in teacher's class. Progress is kept.
create or replace function public.remove_from_class(p_student uuid) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  update public.students
  set teacher_id = null
  where id = p_student and teacher_id = auth.uid();
  if not found then
    raise exception 'This student is not in your class.';
  end if;
end;
$$;

-- Changes the name of a student in the signed-in teacher's class.
create or replace function public.rename_student(p_student uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  if p_name is null or char_length(trim(p_name)) not between 1 and 50 then
    raise exception 'The name must have 1 to 50 characters.';
  end if;
  update public.profiles
  set full_name = trim(p_name)
  where id = p_student and public.is_teacher_of(p_student);
  if not found then
    raise exception 'This student is not in your class.';
  end if;
end;
$$;

-- Only signed-in users may call these. The checks above do the rest.
revoke execute on function public.remove_from_class(uuid) from public, anon;
revoke execute on function public.rename_student(uuid, text) from public, anon;
grant execute on function public.remove_from_class(uuid) to authenticated;
grant execute on function public.rename_student(uuid, text) to authenticated;

commit;

-- Tells the Supabase API about the new functions straight away.
notify pgrst, 'reload schema';