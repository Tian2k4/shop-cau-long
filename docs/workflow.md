# Workflow người + AI agent

Chuyển từ workflow Godine do người dùng cung cấp, điều chỉnh cho Shop bán đồ cầu lông, Windows/PowerShell và GitHub. Đây là quy trình cho trợ lý lập trình trong editor/CLI, không phải chatbot trong website hay dịch vụ agent chạy nền. Một trợ lý có thể làm lần lượt các bước; không yêu cầu nhiều agent chạy song song.

Đề tài và mốc thời gian hiện hành theo [note đính chính](../.agents/notes/proposed/2026-12-18-correct-badminton-topic-agent.md): Shop bán đồ cầu lông, 08/01/2027. Các note trước đó dùng tên cũ chỉ là lịch sử.

## Luồng công việc

```mermaid
flowchart TD
    A[Đọc yêu cầu và quyết định cũ] --> B{Còn quyết định cần nhóm chốt?}
    B -- Có --> C[Proposal Pending và các lựa chọn]
    C --> D[Người quyết định]
    D -- Cần sửa --> C
    D -- Bác bỏ --> R[Lưu Rejected cùng phạm vi bác bỏ]
    D -- Duyệt --> E[Proposal Approved]
    B -- Đã giao triển khai rõ ràng --> E
    E --> F[Plan và status]
    F --> G[Code và kiểm tra phù hợp]
    G --> H[Project review và bàn giao local]
    H --> I[Learning: quyết định, bug, tài liệu]
    H -. Khi người yêu cầu .-> J[Commit / push / PR]
```

## Người thực hiện task

Ghi họ tên người được giao task vào trường `Owner:` trong proposal, plan và status. Dùng tên trên bảng phân công, ví dụ `Owner: Phạm Ngọc Tân` cho 01.01. AI có thể soạn hoặc hỗ trợ triển khai, nhưng không thay tên thành viên bằng `agent`. Nếu chưa phân công, ghi `Owner: Chưa phân công`, không tự đoán từ nhánh Git. Giữ nguyên `Author`, `Reviewer` và ID của ghi chú cũ.

## Discovery và proposal

Đọc `AGENTS.md`, README, mã liên quan; tìm trong `.agents/notes/proposed/`, `implemented/`, `bugs/`. Proposal bị bác vẫn giữ nguyên vị trí để lần sau hiểu lý do. Chỉ coi là xung đột khi yêu cầu mới nằm trong phạm vi của quyết định cũ; trùng tên công nghệ chưa đủ để kết luận.

Copy `proposed/_TEMPLATE.md` cho thay đổi nhiều bước hoặc quyết định cần lưu. ID: `yyyy-mm-dd-<slug>-<owner>`; owner là handle được cung cấp, dùng `agent` khi chưa xác định người thao tác, không tự nhận đó là nhóm trưởng. Không tái sử dụng ID đã có.

`## 9. Human Review` là nơi lưu quyết định của người:

| Decision | Status của proposal | Cách tiếp tục |
|---|---|---|
| Pending | proposed | Chờ quyết định còn thiếu; chưa làm phần phụ thuộc |
| Changes Requested | changes_requested | Sửa cùng proposal, ghi revision |
| Approved | approved | Tạo plan/status và triển khai |
| Rejected | rejected | Ghi Scope of Rejection, giữ file để tra cứu |

Reviewer có thể điền trực tiếp hoặc chỉ thị rõ trong chat. Agent được ghi lại chỉ thị triển khai đã có, trích nguyên câu liên quan ở `Approval Source:`; không được tự suy Approval từ im lặng, kết quả test hay lựa chọn do agent đề xuất. Một yêu cầu đã cho phép triển khai không phải chờ duyệt lần nữa chỉ để điền form. Nếu chưa có chỉ thị thật, giữ Pending.

Thay một quyết định đã chốt: proposal mới có `Overrides: <id>`, lý do và nguồn chỉ thị thay đổi. Không sửa lịch sử để hợp thức hóa thay đổi. Phạm vi setup workflow hiện tại đã được người dùng yêu cầu trong chat, không cần proposal Pending mới để cài chính workflow này.

## Triển khai và trạng thái

Copy `implemented/_TEMPLATE/plan.md` và `status.md` vào `implemented/<id>/`. Plan nêu file/phạm vi, hành vi, cách kiểm chứng và cách hoàn tác. Đang làm tiếp thì đọc note hiện có, không ghi đè.

Vòng đời: `planned → in_progress ⇄ blocked → validation → completed`.

- `blocked`: ghi thiếu điều gì, tác động tới bước nào; vẫn làm phần độc lập có thể làm.
- `validation`: đã sửa, đang kiểm tra hoặc review; bảng kiểm ghi PASS/FAIL/NOT_RUN theo thực tế.
- `completed`: nghiệm thu local đã đạt, review không còn lỗi chặn, đã bàn giao. Trạng thái Git ghi riêng `not_requested | local_only | committed | pushed | merged`; completed không có nghĩa đã commit/push/merge.

Thay đổi vượt phạm vi thực sự (nghiệp vụ mới, stack mới, dữ liệu thật) cần người chốt; lựa chọn triển khai thông thường trong phạm vi đã giao do agent xử lý và ghi vào Deviations/Decisions khi cần.

## Validation và review

- Chỉ tài liệu: kiểm link, tính nhất quán và `scripts/notes-index.ps1 -Check` khi có note. Không bắt buộc chạy PHPUnit cho mỗi sửa chữ.
- PHP/Laravel hoặc script kiểm tra: `scripts/check.ps1`; có thể thêm `-Filter <test>` để chạy test liên quan.
- Trang chào: khởi động `artisan serve`, chạy `scripts/check.ps1 -CheckHttp`; kiểm HTTP 200 và heading đúng.
- Frontend đã chốt ReactJS trong `frontend/`; chạy `pnpm build` tại đó khi thay đổi frontend. Build không thay thế kiểm thử hành vi; kiểm luồng giao diện liên quan theo tiêu chí nghiệm thu của task. Cơ sở dữ liệu chính thức là PostgreSQL; test Laravel hiện dùng SQLite in-memory, nên phần phụ thuộc PostgreSQL cần kiểm chứng riêng.
- Không tạo test chỉ lặp lại implementation. Kiểm script mới bằng tình huống thành công và lỗi có ý nghĩa; test dùng SQLite in-memory như `phpunit.xml` hiện tại.

`project-review` soát scope, quyết định cũ, yêu cầu giảng viên, bảo mật và tài liệu. Reviewer người vẫn quyết định nghiệp vụ; tự review của agent không thay thế việc đó.

## Bộ nhớ và learning

Nguồn dữ liệu ở `.agents/notes/`, index sinh bằng `scripts/notes-index.ps1`, không sửa bảng tổng hợp tay. Khi gặp bug thật, tạo note từ `bugs/_TEMPLATE.md`; lỗi chỉ do sandbox hoặc thiếu quyền mạng cần ghi đúng môi trường, không kết luận là bug ứng dụng.

Báo cáo bàn giao gồm: Changed, Behavior, Scope, Tests, Risks, Status và Git. Chỉ liệt kê lệnh đã chạy; nếu bị chặn, ghi nguyên nhân đã xác nhận và phần chưa kiểm được. Không lưu secret, thông tin thanh toán thật hoặc dữ liệu khách hàng vào note.

## Khác biệt có chủ ý với Godine

- Không tự nhánh/commit/push/merge; repo nhóm dùng GitHub và các nhánh cá nhân đã có, không dùng GitLab/develop.
- Chấp nhận chỉ thị triển khai rõ ràng trong chat làm nguồn duyệt, không bắt người điền lại form.
- Completed đo kết quả local; trạng thái Git được ghi riêng.
- Script dùng PowerShell và PHP có sẵn, không yêu cầu Python, Docker, n8n hay công nghệ của Godine.
- Không mang theo source nghiệp vụ, credential, team, note lịch sử hay cấu hình dịch vụ của Godine.
