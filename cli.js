#!/usr/bin/env node
const yargs = require("yargs"),
      axios = require('axios'),
      inquirer = require('inquirer'),
      codegen = require("postman-code-generators");
/**
 * User Input
 */
const options = yargs
    .usage("Usage: [-f <file> OR -a <apitoken>] -l <language> -v <variant> --listlangs")
    .option("file", { alias: "f", describe: "JSON file of the Postman collection. (Warning: Not to be used with --apitoken)", type: "string", default: false })
    .option("apitoken", { alias: "a", describe: "Used to access Postman collections. (Warning: Not to be used with --file)", type: "string", default: false })
    .option("language", { alias: "l", describe: "Option to pass to Postman CodeGen. EX: php", type: "string", default: false })
    .option("variant", { alias: "v", describe: "Option to pass to Postman CodeGen. EX: guzzle", type: "string", default: false })
    .option("listlangs", { alias: "ll", describe: "Output list of Postman Languages/Variants available to output. EX: true", type: "boolean", default: false })
    .check(argv => {
        // Handle if the user passes --ll/--listlangs
        // ...Also, make sure this is first here within check()
        if (argv.listlangs) {
            let langs = [];
            codegen.getLanguageList().forEach(function (lang) {
                let variants = [];
                lang.variants.forEach(function (variant) {
                    variants.push({name: variant.key});
                });
                variants.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
                langs.push({name: lang.key, variants: variants});
            });
            langs.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
            let stringOutput = "####################\n#######Format#######\n####################\n\n";
            stringOutput = stringOutput + "Language\n....Variant\n####################\n\n";
            langs.forEach((lang) => {
                stringOutput = stringOutput + lang.name;
                if (lang.variants.length > 0) {
                    lang.variants.forEach((variant) => {
                        stringOutput = stringOutput + "\n...." + variant.name;
                    });
                }
                stringOutput = stringOutput + "\n";
            });
            throw new Error(stringOutput);
        } else if (argv.language.length === 0 || argv.variant.length === 0) {
            // We could make these mandatory but that would screw with the listlangs functionality/purpose
            throw new Error('Missing required arguments: language, variant');
        }

        // Make sure there's no confusion around file and apitoken for the user
        if (!argv.file && !argv.apitoken) {
            throw new Error('Must provide --file or --apitoken option.');
        }
        if (argv.file && argv.apitoken) {
            throw new Error('Must provide --file or --apitoken option, not both.');
        }

        return true;
    })
    .argv;
/**
 * Postman Code Gen
 */
let language = options.language,
    variant = options.variant,
    /**
     * @todo We'll leave this blank for now. Maybe something to improve later?
     */
    codegenOptions = {},
/**
 * Postman Collection
 */
    fs = require('fs'), // needed to read JSON file from disk
    Collection = require('postman-collection').Collection,
    myCollection;
if (options.file) {
    // This is a direct export of the Okta Authentication Collection found here
    // https://developer.okta.com/docs/reference/postman-collections/
    // This was left here so you can easily try something out
    // collection_file = './collections/Authentication-Okta-API.postman_collection.json';
    let collection_file = options.file;
    myCollection = new Collection(JSON.parse(fs.readFileSync(collection_file).toString()));
    myCollection.items.each(function (item) {
        runCodeGen(item);
    });
}

/**
 * Postman API calls
 * Read about Postman API Keys here...
 *  - https://learning.postman.com/docs/developer/intro-api/#generating-a-postman-api-key
 */
if (options.apitoken) {
    // Need to use this api token and see if we can get a list of collections
    axios({
        method: 'get',
        url: 'https://api.getpostman.com/collections',
        headers: {
            "X-Api-Key": options.apitoken
        }
    }).then(function (response) {
        // Let's create an array of objects from our response and sort them by name
        let collections = [];
        response.data.collections.forEach(function (collection) {
            collections.push({
                name: collection.name,
                value: collection.id
            });
        });
        collections.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
        // Need to present the user with all of the collections
        inquirer
            .prompt([
                {
                    type: 'list',
                    choices: collections,
                    name: 'chosenPostmanCollection',
                    message: "Please choose from your collection..."
                }
            ])
            .then((answers) => {
                // Now we need to get the chosen collection
                axios({
                    method: 'get',
                    url: 'https://api.getpostman.com/collections/' + answers.chosenPostmanCollection,
                    headers: {
                        "X-Api-Key": options.apitoken
                    }
                }).then(function (response) {
                    myCollection = new Collection(response.data.collection);
                    myCollection.items.each(function (item) {
                        runCodeGen(item);
                    });
                });
            })
            .catch((error) => {
                if (error.isTtyError) {
                    // Prompt couldn't be rendered in the current environment
                } else {
                    // Something else went wrong
                }
            });
    });
}

function runCodeGen(item) {
    // check if item is a group
    if (item.items !== undefined) {
        item.items.each(function (item) {
            runCodeGen(item);
        });
    }

    // Attempt to generate some guzzle code
    if (item.request !== undefined) {
        let filename = item.name.trim().replace(/\s+/g, '-').toLowerCase();
        codegen.convert(language, variant, item.request, codegenOptions, function (error, snippet) {
            if (error) {
                console.log("Code Conversion Error: ");
                console.log(error);
            }
            // handle snippet
            console.log(filename);
            console.log('=========================================');
            console.log(snippet);
            console.log('=========================================');
            console.log('=========================================');
            console.log('=========================================');

            // Create File
            fs.writeFile('./output/' + filename, snippet, function (error) {
                if (error) {
                    console.log("Write File Error: ");
                    console.log(error);
                }
            });
        });
        return true;
    }
    return false;
}
