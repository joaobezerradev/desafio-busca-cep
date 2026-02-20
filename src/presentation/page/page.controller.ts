import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller()
export class PageController {
    @Get()
    index(@Res() res: Response) {
        return res.render('index', {
            title: 'Busca de CEPs por Raio',
            defaultCep: '01001-000',
            defaultRaio: '5',
        });
    }
}
