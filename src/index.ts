#!/usr/bin/env node
import yargs from 'yargs/yargs';
import { hideBin } from 'yargs/helpers';
import { BlockBanner } from './BlockBanner';
import { DotBanner } from './DotBanner';

// Définition des options avec yargs
const argv = yargs(hideBin(process.argv))
    .locale('en')
    .option('comment', {
        alias: 'c',
        describe:
            'Choose either "#" or "//" to make the banner embeddable in a source code (# for python, ansible, and // for typesctipt or javascript)',
        type: 'string',
        choices: ['#', '//', ''],
        default: '',
        demandOption: false,
    })
    .option('style', {
        alias: 's',
        describe: 'Choose either "dot" or "block"',
        type: 'string',
        choices: ['dot', 'block'],
        default: 'block',
        demandOption: false,
    })
    .option('width', {
        alias: 'w',
        describe:
            'Defines max number of rendered characters visible in each ligne (will truncate to words)',
        type: 'number',
        default: 0,
        demandOption: false,
    })
    .parseSync();

const sText = argv._.join(' ');

function formatText(text: string, width: number) {
    if (width == Infinity) {
        return [text];
    }
    return text.split(' ').reduce(
        (acc, curr) => {
            const i = acc.length - 1;
            if (acc[i] == '') {
                acc[i] = curr;
            } else {
                const sNewText = acc[i] + ' ' + curr;
                if (sNewText.length > width) {
                    acc.push(curr);
                } else {
                    acc[i] += ' ' + curr;
                }
            }
            return acc;
        },
        ['']
    );
}

function displayBanner(
    sText: string,
    width: number,
    sCommentChar: string,
    bannerFunc: (sText: string) => string[]
) {
    const aText = formatText(sText, width);
    const aOutput: string[] = [];
    aText.forEach((sPart) => {
        bannerFunc(sPart).forEach((s) => {
            aOutput.push(sCommentChar + s);
        });
    });
    return aOutput.join('\n');
}

function main() {
    const sCommentChar = argv.comment ? argv.comment + ' ' : '';
    switch (argv.style) {
        case 'dot': {
            console.log(
                displayBanner(sText, argv.width || Infinity, sCommentChar, (t) =>
                    DotBanner.renderString(t).split('\n')
                )
            );
            break;
        }
        case 'block': {
            console.log(
                displayBanner(sText, argv.width || Infinity, sCommentChar, (t) =>
                    BlockBanner.renderString(t).split('\n')
                )
            );
            break;
        }
    }
}

main();
