export type StorePaginationProps = {
  current: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
  /** Extra class for spacing around the page numbers. */
  className?: string;
};
