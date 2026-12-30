import { it, expect } from "vitest";

it("debug where it hangs", async () => {
  const t0 = Date.now();
  const f = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "x.png", { type: "image/png" });
  console.log("A file made", Date.now() - t0);
  const t1 = Date.now();
  const fd = new FormData();
  fd.append("file", f);
  console.log("B formdata appended", Date.now() - t1);
  const t2 = Date.now();
  const req = new Request("http://localhost/x", { method: "POST", body: fd });
  console.log("C request made", Date.now() - t2);
  const t3 = Date.now();
  const form = await req.formData();
  console.log("D formdata resolved", Date.now() - t3);
  const got = form.get("file") as File;
  console.log("E got", got.constructor.name, got.type, got.size, "arrayBuffer", typeof (got as any).arrayBuffer);
});
