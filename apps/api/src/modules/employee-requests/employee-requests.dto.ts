import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Role } from '@axiavault/shared';

export class CreateEmployeeRequestDto {
  @ApiProperty({ example: 'David Guetta', description: 'Employee full name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'david@techcorp.com', description: 'Employee email' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ enum: Role, example: Role.USER, description: 'Requested role (ADMIN, MANAGER, USER)' })
  @IsEnum(Role)
  @IsNotEmpty()
  role!: Role;
}

export class RejectEmployeeRequestDto {
  @ApiProperty({ example: 'Quota d\'utilisateurs dépassé ou profil non éligible' })
  @IsString()
  @IsNotEmpty()
  reason!: string;
}
