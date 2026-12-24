import { describe, expect, it, vi } from 'vitest';
import { AppError, ERROR_CODES } from '@educational-arena/shared';
import type { AccessDirectoryRepository } from '../ports/access-directory.repository.js';
import { AccessDirectoryService } from './access-directory.service.js';

function harness() {
  const listUsers = vi.fn<AccessDirectoryRepository['listUsers']>(async () => ({
    items: [],
    total: 45,
  }));
  const directory: AccessDirectoryRepository = {
    listUsers,
    findUserDetail: async () => null,
    listRoles: async () => [],
    findRole: async () => null,
    listPermissions: async () => [],
  };
  return { listUsers, service: new AccessDirectoryService(directory) };
}

describe('AccessDirectoryService', () => {
  it('turns a page number into an offset and echoes paging info', async () => {
    const { service, listUsers } = harness();

    const page = await service.listUsers({ q: 'an', roleCode: 'teacher', page: 3, pageSize: 10 });

    expect(listUsers).toHaveBeenCalledWith({
      search: 'an',
      roleCode: 'teacher',
      skip: 20,
      take: 10,
    });
    expect(page).toEqual({ items: [], page: 3, pageSize: 10, total: 45 });
  });

  it('reports a missing user or role as NOT_FOUND', async () => {
    const { service } = harness();

    await expect(service.getUser('user-1')).rejects.toMatchObject({
      code: ERROR_CODES.NOT_FOUND,
      status: 404,
    } satisfies Partial<AppError>);
    await expect(service.getRole('ghost')).rejects.toMatchObject({
      code: ERROR_CODES.NOT_FOUND,
    } satisfies Partial<AppError>);
  });
});
