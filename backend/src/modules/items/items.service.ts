import { Injectable } from "@nestjs/common";
import { ApiError } from "../../common/api-error.js";
import { toApi } from "../../common/serialize.js";
import type { CreateCatalogItemDto, UpdateCatalogItemDto } from "../../common/dto.js";
import { ItemsRepository } from "./items.repository.js";

@Injectable()
export class ItemsService {
  constructor(private readonly repository: ItemsRepository) {}
  async list(userId: string) { return { items: toApi(await this.repository.list(userId)) }; }
  async create(userId: string, input: CreateCatalogItemDto) {
    const item = await this.repository.create(userId, {
      name: input.name.trim(), description: input.description?.trim() ?? "", rate: input.rate ?? 0, unit: input.unit?.trim() ?? "",
    });
    return { item: toApi(item) };
  }
  async update(userId: string, id: string, input: UpdateCatalogItemDto) {
    const data = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
    if (!Object.keys(data).length) throw ApiError.badRequest("No fields to update");
    const [item] = await this.repository.update(userId, id, data);
    if (!item) throw ApiError.notFound("Item not found");
    return { item: toApi(item) };
  }
  async remove(userId: string, id: string) {
    if (!(await this.repository.delete(userId, id)).count) throw ApiError.notFound("Item not found");
    return { ok: true };
  }
}
