import { type ManagedMember } from '../../../domain/member-management';
import type {
  RoleAssignmentAdminMember,
  RoleAssignmentAdminRecord,
  RoleAssignmentAdminRole,
} from '../../../server/role-assignment-repository';

export type MemberFormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

export type MemberDialogState =
  | {
      mode: 'create';
      member: null;
      form: MemberFormState;
    }
  | {
      mode: 'edit';
      member: ManagedMember;
      form: MemberFormState;
    };

export const emptyForm: MemberFormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
};

export type RoleAssignmentAdminData = {
  members: RoleAssignmentAdminMember[];
  roles: RoleAssignmentAdminRole[];
  assignments: RoleAssignmentAdminRecord[];
};

export function toFormState(member: ManagedMember): MemberFormState {
  return {
    firstName: member.firstName,
    lastName: member.lastName,
    email: member.email ?? '',
    phone: member.phone ?? '',
  };
}
