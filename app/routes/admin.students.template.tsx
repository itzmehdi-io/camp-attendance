import { requireAdmin } from "~/.server/guards";
import { buildXlsx, xlsxHeaders } from "~/.server/export/xlsx";

export async function loader({ request }: { request: Request }) {
  await requireAdmin(request);

  const file = buildXlsx([
    {
      name: "اعضا",
      columns: [
        { header: "کد ملی", width: 18 },
        { header: "نام", width: 18 },
        { header: "نام خانوادگی", width: 20 },
        { header: "شماره تماس", width: 18 },
        { header: "پایه", width: 14 },
        { header: "مدرسه", width: 26 },
        { header: "شماره صندلی", width: 14 },
      ],
      rows: [],
    },
  ]);

  return new Response(file.slice().buffer as ArrayBuffer, {
    headers: xlsxHeaders("students-import-template.xlsx"),
  });
}
