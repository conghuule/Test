const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Mini LMS API",
    version: "1.0.0",
    description: "API documentation for Parent, Student, Class, Registration, and Subscription flows."
  },
  servers: [
    {
      url: "http://localhost:4000",
      description: "Local backend"
    }
  ],
  tags: [
    { name: "Health" },
    { name: "Parents" },
    { name: "Students" },
    { name: "Classes" },
    { name: "Registrations" },
    { name: "Subscriptions" }
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        responses: {
          200: {
            description: "OK",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    ok: { type: "boolean", example: true }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/parents": {
      get: {
        tags: ["Parents"],
        summary: "List parents",
        responses: {
          200: {
            description: "List of parents",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Parent" }
                }
              }
            }
          }
        }
      },
      post: {
        tags: ["Parents"],
        summary: "Create parent",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateParentBody"
              }
            }
          }
        },
        responses: {
          201: {
            description: "Parent created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Parent" }
              }
            }
          },
          400: { $ref: "#/components/responses/BadRequest" },
          409: { $ref: "#/components/responses/Conflict" }
        }
      }
    },
    "/api/parents/{id}": {
      get: {
        tags: ["Parents"],
        summary: "Get parent by id",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "integer", example: 1 }
          }
        ],
        responses: {
          200: {
            description: "Parent detail",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ParentWithStudents" }
              }
            }
          },
          404: { $ref: "#/components/responses/NotFound" }
        }
      }
    },
    "/api/students": {
      get: {
        tags: ["Students"],
        summary: "List students",
        responses: {
          200: {
            description: "List of students",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/StudentWithParent" }
                }
              }
            }
          }
        }
      },
      post: {
        tags: ["Students"],
        summary: "Create student",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateStudentBody"
              }
            }
          }
        },
        responses: {
          201: {
            description: "Student created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Student" }
              }
            }
          },
          400: { $ref: "#/components/responses/BadRequest" },
          404: { $ref: "#/components/responses/NotFound" }
        }
      }
    },
    "/api/students/{id}": {
      get: {
        tags: ["Students"],
        summary: "Get student by id",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "integer", example: 1 }
          }
        ],
        responses: {
          200: {
            description: "Student detail",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/StudentDetail" }
              }
            }
          },
          404: { $ref: "#/components/responses/NotFound" }
        }
      }
    },
    "/api/classes": {
      get: {
        tags: ["Classes"],
        summary: "List classes",
        parameters: [
          {
            in: "query",
            name: "day",
            required: false,
            schema: {
              type: "string",
              enum: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"]
            },
            description: "Optional weekday filter"
          }
        ],
        responses: {
          200: {
            description: "List of classes",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Class" }
                }
              }
            }
          },
          400: { $ref: "#/components/responses/BadRequest" }
        }
      },
      post: {
        tags: ["Classes"],
        summary: "Create class",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateClassBody"
              }
            }
          }
        },
        responses: {
          201: {
            description: "Class created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Class" }
              }
            }
          },
          400: { $ref: "#/components/responses/BadRequest" }
        }
      }
    },
    "/api/registrations": {
      get: {
        tags: ["Registrations"],
        summary: "List registrations",
        responses: {
          200: {
            description: "List of registrations",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ClassRegistrationDetail" }
                }
              }
            }
          }
        }
      }
    },
    "/api/classes/{class_id}/register": {
      post: {
        tags: ["Registrations"],
        summary: "Register student to class",
        parameters: [
          {
            in: "path",
            name: "class_id",
            required: true,
            schema: { type: "integer", example: 1 }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateRegistrationBody" }
            }
          }
        },
        responses: {
          201: {
            description: "Registration created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ClassRegistrationDetail" }
              }
            }
          },
          400: { $ref: "#/components/responses/BadRequest" },
          404: { $ref: "#/components/responses/NotFound" },
          409: { $ref: "#/components/responses/Conflict" }
        }
      }
    },
    "/api/registrations/{id}": {
      delete: {
        tags: ["Registrations"],
        summary: "Cancel registration",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "integer", example: 1 }
          }
        ],
        responses: {
          200: {
            description: "Cancellation result",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Registration cancelled" },
                    refunded_session: { type: "boolean", example: true }
                  }
                }
              }
            }
          },
          404: { $ref: "#/components/responses/NotFound" }
        }
      }
    },
    "/api/subscriptions": {
      post: {
        tags: ["Subscriptions"],
        summary: "Create subscription",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateSubscriptionBody" }
            }
          }
        },
        responses: {
          201: {
            description: "Subscription created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Subscription" }
              }
            }
          },
          400: { $ref: "#/components/responses/BadRequest" },
          404: { $ref: "#/components/responses/NotFound" }
        }
      }
    },
    "/api/subscriptions/{id}": {
      get: {
        tags: ["Subscriptions"],
        summary: "Get subscription by id",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "integer", example: 1 }
          }
        ],
        responses: {
          200: {
            description: "Subscription detail",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SubscriptionDetail" }
              }
            }
          },
          404: { $ref: "#/components/responses/NotFound" }
        }
      }
    },
    "/api/subscriptions/{id}/use": {
      patch: {
        tags: ["Subscriptions"],
        summary: "Use one subscription session",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "integer", example: 1 }
          }
        ],
        responses: {
          200: {
            description: "Updated subscription",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Subscription" }
              }
            }
          },
          400: { $ref: "#/components/responses/BadRequest" },
          404: { $ref: "#/components/responses/NotFound" }
        }
      }
    }
  },
  components: {
    responses: {
      BadRequest: {
        description: "Bad request",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      NotFound: {
        description: "Resource not found",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      Conflict: {
        description: "Conflict",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ErrorResponse"
            }
          }
        }
      }
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string" }
        }
      },
      Parent: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Nguyen Van A" },
          phone: { type: "string", example: "0900000001" },
          email: { type: "string", example: "parent1@example.com" }
        }
      },
      CreateParentBody: {
        type: "object",
        required: ["name", "phone", "email"],
        properties: {
          name: { type: "string", example: "Nguyen Van A" },
          phone: { type: "string", example: "0900000001" },
          email: { type: "string", example: "parent1@example.com" }
        }
      },
      Student: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Nguyen Bao An" },
          dob: { type: "string", format: "date-time" },
          gender: { type: "string", example: "male" },
          currentGrade: { type: "string", example: "Grade 5" },
          parentId: { type: "integer", example: 1 }
        }
      },
      StudentWithParent: {
        allOf: [
          { $ref: "#/components/schemas/Student" },
          {
            type: "object",
            properties: {
              parent: { $ref: "#/components/schemas/Parent" }
            }
          }
        ]
      },
      ParentWithStudents: {
        allOf: [
          { $ref: "#/components/schemas/Parent" },
          {
            type: "object",
            properties: {
              students: {
                type: "array",
                items: { $ref: "#/components/schemas/Student" }
              }
            }
          }
        ]
      },
      CreateStudentBody: {
        type: "object",
        required: ["name", "dob", "gender", "current_grade", "parent_id"],
        properties: {
          name: { type: "string", example: "Nguyen Bao An" },
          dob: { type: "string", format: "date", example: "2015-08-01" },
          gender: { type: "string", example: "male" },
          current_grade: { type: "string", example: "Grade 5" },
          parent_id: { type: "integer", example: 1 }
        }
      },
      Class: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Math Starter" },
          subject: { type: "string", example: "Math" },
          dayOfWeek: { type: "string", example: "MONDAY" },
          timeSlot: { type: "string", example: "18:00-19:00" },
          teacherName: { type: "string", example: "Ms. Hoa" },
          maxStudents: { type: "integer", example: 12 }
        }
      },
      CreateClassBody: {
        type: "object",
        required: ["name", "subject", "day_of_week", "time_slot", "teacher_name", "max_students"],
        properties: {
          name: { type: "string", example: "Math Starter" },
          subject: { type: "string", example: "Math" },
          day_of_week: { type: "string", example: "MONDAY" },
          time_slot: { type: "string", example: "18:00-19:00" },
          teacher_name: { type: "string", example: "Ms. Hoa" },
          max_students: { type: "integer", example: 12 }
        }
      },
      ClassRegistration: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          classId: { type: "integer", example: 1 },
          studentId: { type: "integer", example: 1 },
          scheduledAt: { type: "string", format: "date-time" }
        }
      },
      ClassRegistrationDetail: {
        allOf: [
          { $ref: "#/components/schemas/ClassRegistration" },
          {
            type: "object",
            properties: {
              class: { $ref: "#/components/schemas/Class" },
              student: { $ref: "#/components/schemas/Student" }
            }
          }
        ]
      },
      CreateRegistrationBody: {
        type: "object",
        required: ["student_id", "scheduled_at"],
        properties: {
          student_id: { type: "integer", example: 1 },
          scheduled_at: {
            type: "string",
            format: "date-time",
            example: "2026-05-04T18:00:00.000Z"
          }
        }
      },
      Subscription: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          studentId: { type: "integer", example: 1 },
          packageName: { type: "string", example: "Premium 20" },
          startDate: { type: "string", format: "date-time" },
          endDate: { type: "string", format: "date-time" },
          totalSessions: { type: "integer", example: 20 },
          usedSessions: { type: "integer", example: 0 }
        }
      },
      CreateSubscriptionBody: {
        type: "object",
        required: ["student_id", "package_name", "start_date", "end_date", "total_sessions"],
        properties: {
          student_id: { type: "integer", example: 1 },
          package_name: { type: "string", example: "Premium 20" },
          start_date: { type: "string", format: "date", example: "2026-01-01" },
          end_date: { type: "string", format: "date", example: "2026-12-31" },
          total_sessions: { type: "integer", example: 20 }
        }
      },
      SubscriptionDetail: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          student_id: { type: "integer", example: 1 },
          package_name: { type: "string", example: "Premium 20" },
          total_sessions: { type: "integer", example: 20 },
          used_sessions: { type: "integer", example: 5 },
          remaining_sessions: { type: "integer", example: 15 },
          start_date: { type: "string", format: "date-time" },
          end_date: { type: "string", format: "date-time" },
          student: { $ref: "#/components/schemas/Student" }
        }
      },
      StudentDetail: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Nguyen Bao An" },
          dob: { type: "string", format: "date-time" },
          gender: { type: "string", example: "male" },
          currentGrade: { type: "string", example: "Grade 5" },
          parentId: { type: "integer", example: 1 },
          parent: { $ref: "#/components/schemas/Parent" },
          subscriptions: {
            type: "array",
            items: { $ref: "#/components/schemas/Subscription" }
          },
          registrations: {
            type: "array",
            items: {
              allOf: [
                { $ref: "#/components/schemas/ClassRegistration" },
                {
                  type: "object",
                  properties: {
                    class: { $ref: "#/components/schemas/Class" }
                  }
                }
              ]
            }
          }
        }
      }
    }
  }
};

export default openApiSpec;
