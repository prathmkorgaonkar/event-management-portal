export interface CategoryNode {
    id: string;
    name: string;
    parentId: string | null;
    children: CategoryNode[];
}