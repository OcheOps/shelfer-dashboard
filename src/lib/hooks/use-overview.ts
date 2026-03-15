import { useQuery } from "@tanstack/react-query";
import { salesApi, productsApi, branchesApi } from "@/lib/api/endpoints";
import { format, subDays } from "date-fns";

export function useDailySummary(days = 30) {
  const from = format(subDays(new Date(), days), "yyyy-MM-dd");
  const to = format(new Date(), "yyyy-MM-dd");

  return useQuery({
    queryKey: ["daily-summary", from, to],
    queryFn: async () => {
      const res = await salesApi.dailySummary(from, to);
      return res.data.data;
    },
  });
}

export function useOverviewStats() {
  const products = useQuery({
    queryKey: ["products-count"],
    queryFn: async () => {
      const res = await productsApi.list({ page: 1, per_page: 1 });
      return res.data.pagination.total_count;
    },
  });

  const branches = useQuery({
    queryKey: ["branches-count"],
    queryFn: async () => {
      const res = await branchesApi.list({ page: 1, per_page: 1 });
      return res.data.pagination.total_count;
    },
  });

  const todaySales = useQuery({
    queryKey: ["today-sales"],
    queryFn: async () => {
      const today = format(new Date(), "yyyy-MM-dd");
      const res = await salesApi.dailySummary(today, today);
      const data = res.data.data;
      return data.length > 0
        ? data[0]
        : { date: today, total_sales: 0, total_revenue: 0 };
    },
  });

  return { products, branches, todaySales };
}
