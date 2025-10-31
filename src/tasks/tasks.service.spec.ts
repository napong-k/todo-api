import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from './tasks.entitiy';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

const mockTask: Task = {
  id: '123',
  title: 'Test Task',
  description: 'Test Description',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockCreateTaskDto: CreateTaskDto = {
  title: 'New Task',
  description: 'New Description',
  completed: false,
};

const mockUpdateTaskDto: UpdateTaskDto = {
  title: 'Updated Task',
  description: 'Updated Description',
};

describe('TasksService', () => {
  let service: TasksService;

  const mockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  const mockCacheManager = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    store: {},
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockRepository,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of tasks ordered by createdAt DESC', async () => {
      const tasks = [mockTask];
      mockRepository.find.mockResolvedValue(tasks);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(tasks);
    });

    it('should return empty array when no tasks exist', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a task when found', async () => {
      mockRepository.findOne.mockResolvedValue(mockTask);

      const result = await service.findOne('123');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '123' },
      });
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException when task not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('123')).rejects.toThrow(NotFoundException);
      await expect(service.findOne('123')).rejects.toThrow('Task not found');
    });
  });

  describe('create', () => {
    it('should create and return a new task', async () => {
      const createdTask = { ...mockTask, ...mockCreateTaskDto };
      mockRepository.create.mockReturnValue(createdTask);
      mockRepository.save.mockResolvedValue(createdTask);

      const result = await service.create(mockCreateTaskDto);

      expect(mockRepository.create).toHaveBeenCalledWith(mockCreateTaskDto);
      expect(mockRepository.save).toHaveBeenCalledWith(createdTask);
      expect(result).toEqual(createdTask);
    });
  });

  describe('update', () => {
    it('should update and return the updated task', async () => {
      const updatedTask = { ...mockTask, ...mockUpdateTaskDto };
      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.save.mockResolvedValue(updatedTask);

      const result = await service.update('123', mockUpdateTaskDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '123' },
      });
      expect(mockRepository.save).toHaveBeenCalledWith(updatedTask);
      expect(result).toEqual(updatedTask);
    });

    it('should throw NotFoundException when updating non-existent task', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.update('123', mockUpdateTaskDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should delete a task', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 1 });

      await service.remove('123');

      expect(mockRepository.delete).toHaveBeenCalledWith('123');
    });

    it('should handle deletion of non-existent task gracefully', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 0 });

      await expect(service.remove('123')).resolves.toBeUndefined();
    });
  });
});
