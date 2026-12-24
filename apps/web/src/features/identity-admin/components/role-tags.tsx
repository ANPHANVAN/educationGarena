type RoleTagsProps = { roleCodes: readonly string[]; roleNameByCode: Map<string, string> };

export function RoleTags({ roleCodes, roleNameByCode }: RoleTagsProps) {
  if (roleCodes.length === 0) {
    return <span className="text-xs text-ink-subtle">Chưa có vai trò</span>;
  }
  return (
    <ul aria-label="Vai trò" className="flex flex-wrap gap-1">
      {roleCodes.map((roleCode) => (
        <li key={roleCode} className="rounded-md bg-sunken px-2 py-0.5 text-xs text-ink-muted">
          {roleNameByCode.get(roleCode) ?? roleCode}
        </li>
      ))}
    </ul>
  );
}
