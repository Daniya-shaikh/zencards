export interface BoardCard {
  id: number;
  title: string;
  color: string;
  column: number; // index into the column names
  important: boolean;
  due: string;
  darkText?: boolean;
}
