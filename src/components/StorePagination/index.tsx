import { Pagination } from "antd";
import type { StorePaginationProps } from "./types";
import styles from "./styles.module.css";

/** Page numbers for the shop pages, in the shop's dark style. */
const StorePagination: React.FC<StorePaginationProps> = ({ current, total, pageSize, onChange, className }) => (
  <div className={className ? `${styles.pagination} ${className}` : styles.pagination}>
    <Pagination
      current={current}
      total={total}
      pageSize={pageSize}
      showSizeChanger={false}
      onChange={onChange}
    />
  </div>
);

export default StorePagination;
