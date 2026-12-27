import { useState } from 'react';
import { useAppData } from '../../features/learning/dataService';
import { formatDateTimeVN, formatVnd } from '../../lib/formatters';
import type { OrderStatus } from '../../types/database';
import { ORDER_STATUS_META } from '../../types/domain';
import { Surface } from '../../components/ui/Primitives';

export function AdminOrdersPage() {
  const { orders, courses, directoryUsers } = useAppData();
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [query, setQuery] = useState('');

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchQuery = !query.trim() || String(o.order_code).includes(query.trim());
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Đơn hàng PayOS</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Trạng thái đơn chỉ được chuyển sang “Đã thanh toán” bởi webhook PayOS có chữ ký HMAC-SHA256 hợp lệ.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-2">
          {(['all', 'pending', 'paid', 'cancelled', 'expired'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm border cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#183B37] text-[#F5F1E8] border-[#183B37]'
                  : 'bg-[#FFFEFA] text-[#5A605B] border-[#282C29]/15'
              }`}
            >
              {st === 'all' ? 'Tất cả' : ORDER_STATUS_META[st].label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-56">
          <label htmlFor="admin-order-search" className="sr-only">Tìm mã đơn</label>
          <input
            id="admin-order-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mã đơn..."
            className="w-full px-3 py-2 text-sm bg-[#FFFEFA] border border-[#282C29]/18 rounded-sm font-mono"
          />
        </div>
      </div>

      <Surface className="overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[740px]">
          <thead className="border-b border-[#282C29]/12 text-xs text-[#5A605B] bg-[#F5F1E8]/50">
            <tr>
              <th className="py-3 px-4 font-medium">Mã đơn</th>
              <th className="py-3 px-4 font-medium">Học viên</th>
              <th className="py-3 px-4 font-medium">Khóa học</th>
              <th className="py-3 px-4 font-medium text-right">Số tiền</th>
              <th className="py-3 px-4 font-medium">Tạo lúc</th>
              <th className="py-3 px-4 font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#282C29]/10">
            {filtered.map((o) => {
              const student = directoryUsers.find((u) => u.id === o.user_id);
              const course = courses.find((c) => c.id === o.course_id);
              const meta = ORDER_STATUS_META[o.status];
              return (
                <tr key={o.id} className="hover:bg-[#F5F1E8]/40">
                  <td className="py-3.5 px-4 font-mono tabular-nums text-[#282C29]">{o.order_code}</td>
                  <td className="py-3.5 px-4 text-[#282C29]">{student?.full_name || '—'}</td>
                  <td className="py-3.5 px-4 text-[#5A605B]">{course?.title || '—'}</td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-right text-[#183B37]">
                    {formatVnd(o.amount_vnd)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#5A605B]">
                    {formatDateTimeVN(o.created_at)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-sm ${meta.className}`}>
                      {meta.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Surface>
    </div>
  );
}
