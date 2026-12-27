import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { formatDateTimeVN, formatVnd } from '../../lib/formatters';
import { ORDER_STATUS_META } from '../../types/domain';
import { EmptyState, Surface } from '../../components/ui/Primitives';

export function OrdersPage() {
  const { user } = useAuth();
  const { orders, courses } = useAppData();

  const myOrders = orders.filter((o) => o.user_id === user?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Lịch sử đơn hàng</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Học viên chỉ xem được đơn hàng của riêng mình và không thể tự chỉnh sửa trạng thái thanh toán.
        </p>
      </div>

      {myOrders.length === 0 ? (
        <EmptyState
          title="Chưa có đơn hàng nào"
          description="Khi đăng ký khóa học, mã đơn và trạng thái giao dịch PayOS sẽ hiển thị tại đây."
        />
      ) : (
        <Surface className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[640px]">
            <thead className="border-b border-[#282C29]/12 text-xs text-[#5A605B] bg-[#F5F1E8]/50">
              <tr>
                <th className="py-3 px-4 font-medium">Mã đơn</th>
                <th className="py-3 px-4 font-medium">Khóa học</th>
                <th className="py-3 px-4 font-medium text-right">Số tiền</th>
                <th className="py-3 px-4 font-medium">Thời điểm</th>
                <th className="py-3 px-4 font-medium">Trạng thái</th>
                <th className="py-3 px-4 font-medium text-right">Tra cứu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#282C29]/10">
              {myOrders.map((order) => {
                const course = courses.find((c) => c.id === order.course_id);
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <tr key={order.id} className="hover:bg-[#F5F1E8]/40">
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#282C29]">
                      {order.order_code}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#282C29]">
                      {course?.title || 'Khóa học'}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-right text-[#183B37]">
                      {formatVnd(order.amount_vnd)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#5A605B]">
                      {formatDateTimeVN(order.created_at)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-sm ${meta.className}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/thanh-toan/ket-qua?orderCode=${order.order_code}`}
                        className="text-xs font-medium text-[#183B37] hover:underline whitespace-nowrap"
                      >
                        Chi tiết
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Surface>
      )}
    </div>
  );
}
