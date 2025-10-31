import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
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

describe('TasksController', () => {
  let controller: TasksController;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let service: TasksService;

  const mockTasksService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: mockTasksService,
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
    service = module.get<TasksService>(TasksService);

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of tasks', async () => {
      const tasks = [mockTask];
      mockTasksService.findAll.mockResolvedValue(tasks);

      const result = await controller.findAll();

      expect(mockTasksService.findAll).toHaveBeenCalled();
      expect(result).toEqual(tasks);
    });
  });

  describe('findOne', () => {
    it('should return a single task', async () => {
      mockTasksService.findOne.mockResolvedValue(mockTask);

      const result = await controller.findOne('123');

      expect(mockTasksService.findOne).toHaveBeenCalledWith('123');
      expect(result).toEqual(mockTask);
    });
  });

  describe('create', () => {
    it('should create and return a new task', async () => {
      mockTasksService.create.mockResolvedValue(mockTask);

      const result = await controller.create(mockCreateTaskDto);

      expect(mockTasksService.create).toHaveBeenCalledWith(mockCreateTaskDto);
      expect(result).toEqual(mockTask);
    });
  });

  describe('update', () => {
    it('should update and return the updated task', async () => {
      const updatedTask = { ...mockTask, ...mockUpdateTaskDto };
      mockTasksService.update.mockResolvedValue(updatedTask);

      const result = await controller.update('123', mockUpdateTaskDto);

      expect(mockTasksService.update).toHaveBeenCalledWith(
        '123',
        mockUpdateTaskDto,
      );
      expect(result).toEqual(updatedTask);
    });
  });

  describe('remove', () => {
    it('should remove a task', async () => {
      mockTasksService.remove.mockResolvedValue(undefined);

      const result = await controller.remove('123');

      expect(mockTasksService.remove).toHaveBeenCalledWith('123');
      expect(result).toBeUndefined();
    });
  });
});
