/** Pagination helpers shared by list services and repositories. */

/** Normalized page and page-size input. */
export interface PaginationInput {
  page: number;
  limit: number;
}

/** Converts page-based pagination into Sequelize limit and offset values. */
export const getPagination = ({ page, limit }: PaginationInput) => ({
  limit,
  offset: (page - 1) * limit,
});

/** Builds consistent metadata for paginated API responses. */
export const getPaginationMeta = (total: number, page: number, limit: number) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
});
