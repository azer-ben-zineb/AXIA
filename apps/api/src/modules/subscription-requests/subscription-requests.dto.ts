import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PlanTier } from '@axiavault/shared';

export class CreateSubscriptionRequestDto {
  @ApiProperty({ example: 'Acme Innovation SAS', description: 'Company name' })
  @IsString()
  @IsNotEmpty()
  companyName!: string;

  @ApiProperty({ example: 'Jean Dupont', description: 'Subscriber administrator full name' })
  @IsString()
  @IsNotEmpty()
  subscriberName!: string;

  @ApiProperty({ example: 'jean.dupont@acme.com', description: 'Subscriber email' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: '+33 6 12 34 56 78', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ enum: PlanTier, example: PlanTier.PRO })
  @IsEnum(PlanTier)
  @IsNotEmpty()
  planTier!: PlanTier;

  @ApiProperty({ example: { paymentMethod: 'CREDIT_CARD', cardLast4: '4242' }, required: false })
  @IsOptional()
  billingInfo?: any;
}

export class RejectSubscriptionRequestDto {
  @ApiProperty({ example: 'Informations de facturation invalides ou incomplètes' })
  @IsString()
  @IsNotEmpty()
  reason!: string;
}
