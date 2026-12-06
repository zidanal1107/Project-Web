import { prisma } from "@/lib/prisma";
import type {
  CreateMemberApplicationData,
  GetMemberApplicationsParams,
  SystemActor,
} from "@/types/member-application";
import { Actor } from "@/types/common";

export class ApplicationNotFoundError extends Error {}
export class ApplicationNotPendingError extends Error {}

export class DuplicateApplicationError extends Error {
  constructor(message = "Registration with this email address is still being processed") {
    super(message);
    this.name = "DuplicateApplicationError";
  }
}

class MemberApplicationService {
  static async create(data: CreateMemberApplicationData, actor: SystemActor) {
    const existing = await prisma.memberApp.findFirst({
      where: {
        Email: data.email,
        Organization_Organization_id: actor.organizationId,
        Status: "PENDING",
      },
      select: {
        App_id: true,
      },
    });

    if (existing) {
      throw new DuplicateApplicationError();
    }

    return prisma.$transaction(async (tx) => {
      const last = await tx.memberApp.aggregate({
        _max: {
          App_id: true,
        },
      });

      const appId = (last._max.App_id ?? BigInt(0)) + BigInt(1);

      const application = await tx.memberApp.create({
        data: {
          App_id: appId,

          Full_Name: data.fullName,
          Email: data.email,
          Phone_Number: data.phoneNumber,

          Tempat_lahir: data.tempatLahir,
          Tanggal_lahir: data.tanggalLahir,
          Jenis_kelamin: data.jenisKelamin,
          Agama: data.agama,

          Jurusan: data.jurusan,
          Angkatan: data.angkatan,

          Akun_ig: data.akunIg ?? null,
          Hobi: data.hobi,

          Alamat_asal: data.alamatAsal,
          Alamat_malang: data.alamatMalang,

          Riwayat_pendidikan: data.riwayatPendidikan,
          Pengalaman_organisasi: data.pengalamanOrganisasi ?? null,

          Riwayat_penyakit: data.riwayatPenyakit ?? null,
          Minat_bakat: data.minatBakat,
          Motivasi: data.motivasi,

          Sumber_informasi: data.sumberInformasi,
          Siap_kader: data.siapKader,
          Foto_baju_url: data.fotoBajuUrl ?? null,

          Submitted_at: new Date(),
          Status: "PENDING",
          Organization_Organization_id: actor.organizationId,
          Admin_user_Admin_id: actor.adminId,
          Admin_user_Email: actor.email,
        },
        select: {
          App_id: true,
          Full_Name: true,
          Email: true,
          Phone_Number: true,
          Jurusan: true,
          Angkatan: true,
          Siap_kader: true,
          Submitted_at: true,
          Status: true,
        },
      });

      return application;
    });
  }

  static async getAll(params: GetMemberApplicationsParams) {
    const { page, limit, status, search, organizationId } = params;
    const skip = (page - 1) * limit;

    const where = {
      Organization_Organization_id: organizationId,
      ...(status ? { Status: status } : {}),
      ...(search
        ? {
            OR: [
              { Full_Name: { contains: search } },
              { Email: { contains: search } },
              { Jurusan: { contains: search } },
              { Angkatan: { contains: search } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.memberApp.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          App_id: "desc",
        },
      }),
      prisma.memberApp.count({ where }),
    ]);

    return { items, total };
  }

    static async approve(id: string, actor: Actor) {
    return prisma.$transaction(async (tx) => {
      const application = await tx.memberApp.findFirst({
        where: {
          App_id: BigInt(id),
          Organization_Organization_id: actor.organizationId,
        },
      });
      if (!application) throw new ApplicationNotFoundError();

      // Penjaga atomik: hanya berhasil kalau status masih PENDING
      const updated = await tx.memberApp.updateMany({
        where: {
          App_id: application.App_id,
          Email: application.Email,
          Status: "PENDING",
        },
        data: {
          Status: "APPROVED",
          Admin_user_Admin_id: actor.adminId,
          Admin_user_Email: actor.email,
        },
      });
      if (updated.count === 0) throw new ApplicationNotPendingError();

      const now = new Date();
      const memberNo = await generateMemberNo(tx, now.getFullYear());

      const lastMember = await tx.member.aggregate({
        _max: { Member_Id: true },
      });
      const memberId = (lastMember._max.Member_Id ?? BigInt(0)) + BigInt(1);

      const member = await tx.member.create({
        data: {
          Member_Id: memberId,
          Member_No: memberNo,
          Joined_at: now,
          Status: "ACTIVE",
          // Bawa foto dari formulir pendaftaran ke data anggota
          Photo_url: application.Foto_baju_url,
          Member_app_App_id: application.App_id,
          Member_app_Email: application.Email,
        },
        select: {
          Member_Id: true,
          Member_No: true,
          Joined_at: true,
          Status: true,
        },
      });

      const lastAudit = await tx.auditLog.aggregate({
        _max: { Audit_id: true },
      });
      const auditId = (lastAudit._max.Audit_id ?? BigInt(0)) + BigInt(1);

      await tx.auditLog.create({
        data: {
          Audit_id: auditId,
          Action: "APPLICATION_APPROVED",
          Entity_type: "MemberApplication",
          Entity_id: application.App_id,
          Created_at: now,
          Details: JSON.stringify({
            fullName: application.Full_Name,
            email: application.Email,
            memberId: member.Member_Id.toString(),
            memberNo: member.Member_No,
          }),
          Admin_user_Admin_id: actor.adminId,
          Admin_user_Email: actor.email,
        },
      });

      return {
        application: {
          App_id: application.App_id,
          Full_Name: application.Full_Name,
          Email: application.Email,
          Status: "APPROVED",
        },
        member,
      };
    });
  }

  static async reject(id: string, reason: string | null, actor: Actor) {
    return prisma.$transaction(async (tx) => {
      const application = await tx.memberApp.findFirst({
        where: {
          App_id: BigInt(id),
          Organization_Organization_id: actor.organizationId,
        },
      });
      if (!application) throw new ApplicationNotFoundError();

      const updated = await tx.memberApp.updateMany({
        where: {
          App_id: application.App_id,
          Email: application.Email,
          Status: "PENDING",
        },
        data: {
          Status: "REJECTED",
          Admin_user_Admin_id: actor.adminId,
          Admin_user_Email: actor.email,
        },
      });
      if (updated.count === 0) throw new ApplicationNotPendingError();

      const lastAudit = await tx.auditLog.aggregate({
        _max: { Audit_id: true },
      });
      const auditId = (lastAudit._max.Audit_id ?? BigInt(0)) + BigInt(1);

      await tx.auditLog.create({
        data: {
          Audit_id: auditId,
          Action: "APPLICATION_REJECTED",
          Entity_type: "MemberApplication",
          Entity_id: application.App_id,
          Created_at: new Date(),
          Details: JSON.stringify({
            fullName: application.Full_Name,
            email: application.Email,
            reason,
          }),
          Admin_user_Admin_id: actor.adminId,
          Admin_user_Email: actor.email,
        },
      });

      return {
        App_id: application.App_id,
        Full_Name: application.Full_Name,
        Email: application.Email,
        Status: "REJECTED",
      };
    });
  }
}

async function generateMemberNo(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  year: number
) {
  const prefix = `M-${year}-`;
  const last = await tx.member.findFirst({
    where: { Member_No: { startsWith: prefix } },
    orderBy: { Member_No: "desc" },
    select: { Member_No: true },
  });
  const lastSeq = last ? parseInt(last.Member_No.slice(prefix.length), 10) : 0;
  return `${prefix}${String(lastSeq + 1).padStart(4, "0")}`;
}

export default MemberApplicationService;