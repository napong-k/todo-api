import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { Task } from './tasks.entitiy';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private repo: Repository<Task>,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  async findAll(): Promise<Task[]> {
    const tasks = await this.repo.find({ order: { createdAt: 'DESC' } });
    return tasks;
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.repo.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async create(dto: CreateTaskDto): Promise<Task> {
    const task = this.repo.create(dto);
    const saved = await this.repo.save(task);
    return saved;
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);
    Object.assign(task, dto);
    const saved = await this.repo.save(task);
    return saved;
  }

  async remove(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
