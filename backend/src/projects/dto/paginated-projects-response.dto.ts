import { ProjectResponseDto } from './project-response.dto';

export interface PaginationMetaDto {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export class PaginatedProjectsResponseDto {
  data: ProjectResponseDto[];
  meta: PaginationMetaDto;

  constructor(
    projects: any[],
    totalItems: number,
    currentPage: number,
    itemsPerPage: number,
  ) {
    const totalPages = Math.max(Math.ceil(totalItems / itemsPerPage), 1);

    this.data = projects.map((project) => new ProjectResponseDto(project));
    this.meta = {
      currentPage,
      itemsPerPage,
      totalItems,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    };
  }
}


